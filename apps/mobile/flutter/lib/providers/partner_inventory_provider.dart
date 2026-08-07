import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class PartnerInventoryItem {
  final String id;
  final String productId;
  final String productName;
  final int stockQuantity;

  PartnerInventoryItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.stockQuantity,
  });

  factory PartnerInventoryItem.fromJson(Map<String, dynamic> json) {
    return PartnerInventoryItem(
      id: json['id'],
      productId: json['product_id'],
      productName: json['products'] != null ? json['products']['name'] : 'Unknown Product',
      stockQuantity: json['stock_quantity'] ?? 0,
    );
  }
}

final partnerInventoryProvider = FutureProvider<List<PartnerInventoryItem>>((ref) async {
  ref.watch(partnerInventoryRealtimeProvider);
  final authProfile = await ref.watch(authProfileProvider.future);
  final partnerId = authProfile.logisticsPartnerId;

  if (partnerId == null) {
    return [];
  }

  final response = await Supabase.instance.client
      .from('partner_inventory')
      .select('id, product_id, stock_quantity, products(name)')
      .eq('logistics_partner_id', partnerId);

  return (response as List).map((json) => PartnerInventoryItem.fromJson(json)).toList();
});

class RestockRequestNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> requestRestock(String productId, int quantity) async {
    state = true;
    try {
      final authProfile = await ref.read(authProfileProvider.future);
      final partnerId = authProfile.logisticsPartnerId;

      if (partnerId == null) throw Exception("Not a partner");

      await Supabase.instance.client.from('stock_requests').insert({
        'partner_id': partnerId,
        'product_id': productId,
        'quantity': quantity,
        'status': 'PENDING'
      });

      await Supabase.instance.client.from('audit_logs').insert({
        'action_type': 'RESTOCK_REQUEST',
        'entity': 'Partner $partnerId',
        'description': 'Requested $quantity units of product $productId',
        'user_email': Supabase.instance.client.auth.currentUser?.email ?? 'System',
        'role': 'PARTNER',
      });
      
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final restockRequestProvider = NotifierProvider<RestockRequestNotifier, bool>(() {
  return RestockRequestNotifier();
});
