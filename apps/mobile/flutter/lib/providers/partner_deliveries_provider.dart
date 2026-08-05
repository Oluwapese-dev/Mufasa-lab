import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/order.dart';
import 'auth_provider.dart';

final partnerDeliveriesProvider = FutureProvider<List<Order>>((ref) async {
  final authProfile = await ref.watch(authProfileProvider.future);
  final partnerId = authProfile.logisticsPartnerId;

  if (partnerId == null) {
    return [];
  }

  final response = await Supabase.instance.client
      .from('orders')
      .select('*, customers(*), order_items(*)')
      .eq('assigned_partner_id', partnerId)
      .order('updated_at', ascending: false);

  return (response as List).map((json) => Order.fromJson(json)).toList();
});

class DeliveryActionsNotifier extends StateNotifier<bool> {
  DeliveryActionsNotifier() : super(false);

  Future<void> updateDeliveryStatus(String orderId, String status, String? reason, Ref ref) async {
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
              .select('product_id, quantity')
              .eq('order_id', orderId);
              
          for (var item in (orderRes as List)) {
             final invRes = await Supabase.instance.client
                .from('partner_inventory')
                .select('quantity')
                .eq('logistics_partner_id', partnerId)
                .eq('product_id', item['product_id'])
                .maybeSingle();
                
             if (invRes != null) {
                final currentQty = invRes['quantity'] as int;
                final qtyToDeduct = item['quantity'] as int;
                await Supabase.instance.client
                    .from('partner_inventory')
                    .update({'quantity': currentQty - qtyToDeduct})
                    .eq('logistics_partner_id', partnerId)
                    .eq('product_id', item['product_id']);
             }
          }
        }
      }

      // Log action
      await Supabase.instance.client.from('audit_logs').insert({
        'action_type': 'UPDATE',
        'entity_type': 'DELIVERY',
        'entity_id': orderId,
        'details': {'new_status': status, 'reason': reason},
        'user_id': Supabase.instance.client.auth.currentUser?.id,
      });

      ref.invalidate(partnerDeliveriesProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final deliveryActionsProvider = StateNotifierProvider<DeliveryActionsNotifier, bool>((ref) {
  return DeliveryActionsNotifier();
});
