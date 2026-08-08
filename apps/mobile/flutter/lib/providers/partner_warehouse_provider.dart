import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class PartnerInventoryItem {
  final String id;
  final String productId;
  final String productName;
  final String? productSku;
  final String? category;
  final double? salePrice;
  final String? imageUrl;
  final String? partnerId;
  final String? partnerName;
  final String? partnerRegion;
  final int stockQuantity;
  final int warehouseStock;
  final int salesCount;

  PartnerInventoryItem({
    required this.id,
    required this.productId,
    required this.productName,
    this.productSku,
    this.category,
    this.salePrice,
    this.imageUrl,
    this.partnerId,
    this.partnerName,
    this.partnerRegion,
    required this.stockQuantity,
    this.warehouseStock = 0,
    this.salesCount = 0,
  });

  factory PartnerInventoryItem.fromJson(Map<String, dynamic> json) {
    String pName = 'Unknown Product';
    String? pSku;
    String? pCategory;
    double? pSalePrice;
    String? pImageUrl;
    int hqStock = 0;

    if (json['products'] != null) {
      if (json['products'] is Map) {
        final p = json['products'] as Map<String, dynamic>;
        pName = p['name']?.toString() ?? 'Unknown Product';
        pSku = p['sku']?.toString();
        pCategory = p['category']?.toString();
        pSalePrice = (p['sale_price'] as num?)?.toDouble();
        pImageUrl = p['image_url']?.toString();
        hqStock = (p['stock_quantity'] as num?)?.toInt() ?? 0;
      } else if (json['products'] is List && (json['products'] as List).isNotEmpty) {
        final p = (json['products'] as List).first as Map<String, dynamic>;
        pName = p['name']?.toString() ?? 'Unknown Product';
        pSku = p['sku']?.toString();
        pCategory = p['category']?.toString();
        pSalePrice = (p['sale_price'] as num?)?.toDouble();
        pImageUrl = p['image_url']?.toString();
        hqStock = (p['stock_quantity'] as num?)?.toInt() ?? 0;
      }
    }

    String? partnerName;
    String? partnerRegion;
    if (json['logistics_partners'] != null) {
      if (json['logistics_partners'] is Map) {
        final lp = json['logistics_partners'] as Map<String, dynamic>;
        partnerName = lp['company_name']?.toString();
        partnerRegion = lp['region']?.toString();
      } else if (json['logistics_partners'] is List && (json['logistics_partners'] as List).isNotEmpty) {
        final lp = (json['logistics_partners'] as List).first as Map<String, dynamic>;
        partnerName = lp['company_name']?.toString();
        partnerRegion = lp['region']?.toString();
      }
    }

    return PartnerInventoryItem(
      id: json['id']?.toString() ?? '',
      productId: json['product_id']?.toString() ?? '',
      productName: pName,
      productSku: pSku,
      category: pCategory,
      salePrice: pSalePrice,
      imageUrl: pImageUrl,
      partnerId: json['logistics_partner_id']?.toString(),
      partnerName: partnerName,
      partnerRegion: partnerRegion,
      stockQuantity: (json['stock_quantity'] as num?)?.toInt() ?? 0,
      warehouseStock: hqStock,
      salesCount: (json['sales_count'] as num?)?.toInt() ?? 0,
    );
  }
}

final partnerWarehouseProvider = AsyncNotifierProvider<PartnerWarehouseNotifier, List<PartnerInventoryItem>>(() {
  return PartnerWarehouseNotifier();
});

class PartnerWarehouseNotifier extends AsyncNotifier<List<PartnerInventoryItem>> {
  RealtimeChannel? _realtimeChannel;

  @override
  Future<List<PartnerInventoryItem>> build() async {
    final client = Supabase.instance.client;

    _setupRealtimeSubscription();

    ref.onDispose(() {
      if (_realtimeChannel != null) {
        client.removeChannel(_realtimeChannel!);
      }
    });

    return _fetchPartnerInventory();
  }

  void _setupRealtimeSubscription() {
    try {
      final client = Supabase.instance.client;
      _realtimeChannel = client
          .channel('public:partner_inventory_realtime')
          .onPostgresChanges(
            event: PostgresChangeEvent.all,
            schema: 'public',
            table: 'partner_inventory',
            callback: (payload) async {
              try {
                final fresh = await _fetchPartnerInventory();
                state = AsyncData(fresh);
              } catch (_) {}
            },
          )
          .onPostgresChanges(
            event: PostgresChangeEvent.all,
            schema: 'public',
            table: 'products',
            callback: (payload) async {
              try {
                final fresh = await _fetchPartnerInventory();
                state = AsyncData(fresh);
              } catch (_) {}
            },
          )
          .subscribe();
    } catch (_) {}
  }

  Future<List<PartnerInventoryItem>> _fetchPartnerInventory() async {
    final client = Supabase.instance.client;
    final user = client.auth.currentUser;

    String? userRole;
    String? userPartnerId;
    bool isAllAccess = false;

    if (user != null) {
      try {
        final profileRes = await client
            .from('staff_profiles')
            .select('role, logistics_partner_id')
            .eq('id', user.id)
            .maybeSingle();

        userRole = profileRes?['role']?.toString().toUpperCase();
        userPartnerId = profileRes?['logistics_partner_id']?.toString();

        final allAccessRoles = [
          'SUPER_ADMIN',
          'ADMIN',
          'OPERATIONS_MANAGER',
          'OPERATIONAL_MANAGER',
          'SALES_MANAGER',
          'CALL_CENTER_SUPERVISOR',
          'LOGISTICS_COORDINATOR',
          'WAREHOUSE_MANAGER',
          'WAREHOUSE_STAFF',
          'INVENTORY_MANAGER',
        ];
        isAllAccess = allAccessRoles.contains(userRole);
      } catch (_) {}
    }

    final isPartnerOnly = !isAllAccess && userPartnerId != null;

    // Fetch actual goods allocated to partner hubs directly from partner_inventory
    var query = client.from('partner_inventory').select('''
      id,
      product_id,
      logistics_partner_id,
      stock_quantity,
      sales_count,
      products (
        id,
        name,
        sku,
        category,
        sale_price,
        image_url,
        stock_quantity
      ),
      logistics_partners (
        id,
        company_name,
        region
      )
    ''');

    if (isPartnerOnly) {
      query = query.eq('logistics_partner_id', userPartnerId);
    }

    final response = await query.order('stock_quantity', ascending: false);
    final list = response as List;

    return list
        .map((json) => PartnerInventoryItem.fromJson(json as Map<String, dynamic>))
        .toList();
  }

  Future<void> refresh() async {
    final result = await AsyncValue.guard(() => _fetchPartnerInventory());
    state = result;
  }
}

class RestockRequestNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> requestRestock({
    required String productId,
    required int quantity,
    String? partnerId,
    String? notes,
  }) async {
    state = true;
    try {
      final client = Supabase.instance.client;
      final user = client.auth.currentUser;

      String? targetPartnerId = partnerId;
      String userRole = 'PARTNER';

      if (targetPartnerId == null && user != null) {
        final profileRes = await client
            .from('staff_profiles')
            .select('role, logistics_partner_id')
            .eq('id', user.id)
            .maybeSingle();

        targetPartnerId = profileRes?['logistics_partner_id']?.toString();
        userRole = profileRes?['role']?.toString() ?? 'PARTNER';
      }

      if (targetPartnerId == null) {
        throw Exception("Please select a partner hub for this restock request");
      }

      await client.from('stock_requests').insert({
        'partner_id': targetPartnerId,
        'product_id': productId,
        'quantity': quantity,
        'status': 'PENDING',
      });

      try {
        await client.from('audit_logs').insert({
          'action_type': 'RESTOCK_REQUEST',
          'entity': 'Partner Hub $targetPartnerId',
          'description': 'Requested $quantity units of product $productId',
          'user_email': user?.email ?? 'System',
          'role': userRole,
        });
      } catch (_) {}

      ref.invalidate(partnerWarehouseProvider);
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

class PartnerStockRequest {
  final String id;
  final String partnerId;
  final String productId;
  final String productName;
  final int quantity;
  final String status;
  final DateTime createdAt;

  PartnerStockRequest({
    required this.id,
    required this.partnerId,
    required this.productId,
    required this.productName,
    required this.quantity,
    required this.status,
    required this.createdAt,
  });

  factory PartnerStockRequest.fromJson(Map<String, dynamic> json) {
    return PartnerStockRequest(
      id: json['id'],
      partnerId: json['partner_id'],
      productId: json['product_id'],
      productName: json['products'] != null ? json['products']['name'] ?? 'Unknown Product' : 'Unknown Product',
      quantity: json['quantity'],
      status: json['status'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }
}

final partnerStockRequestsProvider = StreamProvider.family<List<PartnerStockRequest>, String>((ref, targetPartnerId) async* {
  final client = Supabase.instance.client;

  Future<List<PartnerStockRequest>> fetch() async {
    final response = await client
        .from('stock_requests')
        .select('*, products(name)')
        .eq('partner_id', targetPartnerId)
        .order('created_at', ascending: false);
    return (response as List).map((json) => PartnerStockRequest.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('stock_requests')
        .stream(primaryKey: ['id'])
        .eq('partner_id', targetPartnerId);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Partner stock requests realtime error: $e');
  }
});
