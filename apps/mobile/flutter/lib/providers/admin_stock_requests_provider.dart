import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class AdminStockRequest {
  final String id;
  final String partnerId;
  final String partnerName;
  final String productId;
  final String productName;
  final int quantity;
  final String status;
  final DateTime createdAt;

  AdminStockRequest({
    required this.id,
    required this.partnerId,
    required this.partnerName,
    required this.productId,
    required this.productName,
    required this.quantity,
    required this.status,
    required this.createdAt,
  });

  factory AdminStockRequest.fromJson(Map<String, dynamic> json) {
    return AdminStockRequest(
      id: json['id'],
      partnerId: json['partner_id'],
      partnerName: json['logistics_partners'] != null ? json['logistics_partners']['company_name'] ?? 'Unknown' : 'Unknown',
      productId: json['product_id'],
      productName: json['products'] != null ? json['products']['name'] ?? 'Unknown Product' : 'Unknown Product',
      quantity: json['quantity'],
      status: json['status'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }
}

final adminStockRequestsProvider = StreamProvider<List<AdminStockRequest>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<AdminStockRequest>> fetch() async {
    final response = await client
        .from('stock_requests')
        .select('*, logistics_partners(company_name), products(name)')
        .order('created_at', ascending: false);
    return (response as List).map((json) => AdminStockRequest.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('stock_requests')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Admin stock requests realtime subscription error: $e');
  }
});

class AdminStockRequestActionNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> updateRequestStatus(String requestId, String newStatus, {String? partnerId, String? productId, int? quantity}) async {
    state = true;
    try {
      if (newStatus == 'APPROVED') {
        if (partnerId == null || productId == null || quantity == null) {
          throw Exception("Missing data to approve request.");
        }
        
        // 1. Deduct from main warehouse (products table)
        // Note: For a robust app, we'd use a Postgres Function (RPC) to ensure transaction safety,
        // but for now, we'll do sequential updates or just ignore main warehouse deduction if it's infinite stock.
        // Assuming we DO deduct from main warehouse if 'stock_quantity' exists.
        final productRes = await Supabase.instance.client.from('products').select('stock_quantity').eq('id', productId).single();
        final currentStock = productRes['stock_quantity'] as int? ?? 0;
        
        if (currentStock < quantity) {
          throw Exception("Insufficient stock in main warehouse.");
        }

        await Supabase.instance.client
            .from('products')
            .update({'stock_quantity': currentStock - quantity})
            .eq('id', productId);

        // 2. Add to partner inventory
        final partnerInventoryRes = await Supabase.instance.client
            .from('partner_inventory')
            .select()
            .eq('logistics_partner_id', partnerId)
            .eq('product_id', productId)
            .maybeSingle();

        if (partnerInventoryRes != null) {
          final existingQty = partnerInventoryRes['stock_quantity'] as int? ?? 0;
          await Supabase.instance.client
              .from('partner_inventory')
              .update({'stock_quantity': existingQty + quantity})
              .eq('id', partnerInventoryRes['id']);
        } else {
          await Supabase.instance.client.from('partner_inventory').insert({
            'logistics_partner_id': partnerId,
            'product_id': productId,
            'stock_quantity': quantity,
          });
        }
      }

      // 3. Finally, update the request status
      await Supabase.instance.client
          .from('stock_requests')
          .update({'status': newStatus})
          .eq('id', requestId);

      ref.invalidate(adminStockRequestsProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final adminStockRequestActionProvider = NotifierProvider<AdminStockRequestActionNotifier, bool>(AdminStockRequestActionNotifier.new);
