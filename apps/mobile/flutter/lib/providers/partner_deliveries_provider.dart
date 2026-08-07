import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/order.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

final partnerDeliveriesProvider = StreamProvider.family<List<Order>, String?>((ref, specificPartnerId) async* {
  final client = Supabase.instance.client;

  Future<List<Order>> fetch() async {
    final authProfile = await ref.read(authProfileProvider.future);
    final partnerId = specificPartnerId ?? authProfile.logisticsPartnerId;

    if (partnerId == null) {
      return [];
    }

    final response = await client
        .from('orders')
        .select('*, customers(*), order_items(*), logistics_partners!orders_assigned_partner_id_fkey(company_name), riders(name)')
        .eq('assigned_partner_id', partnerId)
        .order('updated_at', ascending: false);

    return (response as List).map((json) => Order.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('orders')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Partner deliveries realtime subscription error: $e');
  }
});

class DeliveryActionsNotifier extends Notifier<bool> {
  @override
  bool build() {
    return false;
  }

  Future<void> updateDeliveryStatus(String orderId, String status, String? reason) async {
    state = true;
    try {
      final updates = <String, dynamic>{'status': status};
      if (reason != null && reason.isNotEmpty) {
        updates['cancel_reason'] = reason;
      }
      
      await Supabase.instance.client
          .from('orders')
          .update(updates)
          .eq('id', orderId);

      // If status is DELIVERED, we need to deduct from partner_inventory.
      if (status == 'DELIVERED') {
        final authProfile = await ref.read(authProfileProvider.future);
        final partnerId = authProfile.logisticsPartnerId;
        
        if (partnerId != null) {
          // Fetch order items to deduct
          final orderRes = await Supabase.instance.client
              .from('order_items')
              .select('product_name, quantity')
              .eq('order_id', orderId);
              
          for (var item in (orderRes as List)) {
             // Find product_id by product_name
             final productRes = await Supabase.instance.client
                 .from('products')
                 .select('id')
                 .eq('name', item['product_name'])
                 .maybeSingle();
             
             if (productRes != null) {
                 final productId = productRes['id'];
                 final invRes = await Supabase.instance.client
                    .from('partner_inventory')
                    .select('stock_quantity')
                    .eq('logistics_partner_id', partnerId)
                    .eq('product_id', productId)
                    .maybeSingle();
                    
                 if (invRes != null) {
                    final currentQty = invRes['stock_quantity'] as int;
                    final qtyToDeduct = item['quantity'] as int;
                    await Supabase.instance.client
                        .from('partner_inventory')
                        .update({'stock_quantity': currentQty - qtyToDeduct})
                        .eq('logistics_partner_id', partnerId)
                        .eq('product_id', productId);
                 }
             }
          }
        }
      }

      // Log action
      await Supabase.instance.client.from('audit_logs').insert({
        'action_type': 'UPDATE_DELIVERY',
        'entity': 'Order $orderId',
        'description': 'Delivery status updated to $status. Reason: $reason',
        'user_email': Supabase.instance.client.auth.currentUser?.email ?? 'System',
        'role': 'PARTNER',
      });

      ref.invalidate(partnerDeliveriesProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }

  Future<void> acceptOrderWithFee(String orderId, double fee) async {
    state = true;
    try {
      await Supabase.instance.client
          .from('orders')
          .update({
            'status': 'ACCEPTED_BY_PARTNER',
            'delivery_fee': fee
          })
          .eq('id', orderId);

      await Supabase.instance.client.from('audit_logs').insert({
        'action_type': 'ACCEPT_WITH_FEE',
        'entity': 'Order $orderId',
        'description': 'Partner accepted order and set delivery fee to ₦$fee',
        'user_email': Supabase.instance.client.auth.currentUser?.email ?? 'System',
        'role': 'PARTNER',
      });

      ref.invalidate(partnerDeliveriesProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }

  Future<void> reassignOrder(String orderId, String newPartnerId) async {
    state = true;
    try {
      await Supabase.instance.client
          .from('orders')
          .update({
            'status': 'ASSIGNED',
            'assigned_partner_id': newPartnerId
          })
          .eq('id', orderId);

      await Supabase.instance.client.from('audit_logs').insert({
        'action_type': 'REASSIGN_DELIVERY',
        'entity': 'Order $orderId',
        'description': 'Manually reassigned to partner $newPartnerId',
        'user_email': Supabase.instance.client.auth.currentUser?.email ?? 'System',
        'role': 'OPERATIONS',
      });

      ref.invalidate(partnerDeliveriesProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final deliveryActionsProvider = NotifierProvider<DeliveryActionsNotifier, bool>(() {
  return DeliveryActionsNotifier();
});
