import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class PartnerInventoryItem {
  final String id;
  final String productId;
  final String productName;
  final String? partnerId;
  final String? partnerName;
  final int stockQuantity;

  PartnerInventoryItem({
    required this.id,
    required this.productId,
    required this.productName,
    this.partnerId,
    this.partnerName,
    required this.stockQuantity,
  });

  factory PartnerInventoryItem.fromJson(Map<String, dynamic> json) {
    return PartnerInventoryItem(
      id: json['id'],
      productId: json['product_id'] ?? '',
      productName: json['products'] != null ? json['products']['name'] : 'Unknown Product',
      partnerId: json['logistics_partner_id'],
      partnerName: json['logistics_partners'] != null ? json['logistics_partners']['company_name'] : null,
      stockQuantity: json['stock_quantity'] ?? 0,
    );
  }
}

final partnerInventoryProvider = StreamProvider<List<PartnerInventoryItem>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<PartnerInventoryItem>> fetch() async {
    final authProfile = await ref.read(authProfileProvider.future);
    final isPartnerOnly = (authProfile.role == 'LOGISTICS_PARTNER' || authProfile.role == 'HUB_MANAGER') && !authProfile.isAllAccess;
    final partnerId = authProfile.logisticsPartnerId;

    var query = client
        .from('partner_inventory')
        .select('id, product_id, logistics_partner_id, stock_quantity, products(name), logistics_partners(company_name)');

    // If partner is logged in and not an admin, filter to their hub.
    // If admin or internal staff, fetch all partner hubs!
    if (isPartnerOnly && partnerId != null) {
      query = query.eq('logistics_partner_id', partnerId);
    }

    final response = await query;
    return (response as List).map((json) => PartnerInventoryItem.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('partner_inventory')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Partner inventory realtime subscription error: $e');
  }
});

class RestockRequestNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> requestRestock(String productId, int quantity) async {
    state = true;
    try {
      final client = Supabase.instance.client;
      final authProfile = await ref.read(authProfileProvider.future);
      final partnerId = authProfile.logisticsPartnerId;

      if (partnerId == null) throw Exception("Partner hub not found for current user");

      await client.from('stock_requests').insert({
        'partner_id': partnerId,
        'product_id': productId,
        'quantity': quantity,
        'status': 'PENDING'
      });

      await client.from('audit_logs').insert({
        'action_type': 'RESTOCK_REQUEST',
        'entity': 'Partner $partnerId',
        'description': 'Requested $quantity units of product $productId',
        'user_email': client.auth.currentUser?.email ?? 'System',
        'role': authProfile.role ?? 'PARTNER',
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
