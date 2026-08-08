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
    );
  }
}

final partnerInventoryProvider = AsyncNotifierProvider<PartnerInventoryNotifier, List<PartnerInventoryItem>>(() {
  return PartnerInventoryNotifier();
});

class PartnerInventoryNotifier extends AsyncNotifier<List<PartnerInventoryItem>> {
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

    // 1. Fetch all active products
    final productsRes = await client
        .from('products')
        .select('id, name, sku, stock_quantity, sale_price, category, image_url, is_active')
        .eq('is_active', true)
        .order('name');
    final activeProducts = (productsRes as List);

    // 2. Fetch partners
    final partnersRes = await client
        .from('logistics_partners')
        .select('id, company_name, region, status')
        .order('company_name');
    final partnersList = (partnersRes as List);

    // 3. Fetch partner inventory rows
    var invQuery = client
        .from('partner_inventory')
        .select('id, product_id, logistics_partner_id, stock_quantity');

    if (isPartnerOnly) {
      invQuery = invQuery.eq('logistics_partner_id', userPartnerId);
    }
    final invRes = await invQuery;
    final invList = (invRes as List);

    // Map: "${logistics_partner_id}_${product_id}" -> record
    final Map<String, dynamic> invMap = {};
    for (final inv in invList) {
      final key = '${inv['logistics_partner_id']}_${inv['product_id']}';
      invMap[key] = inv;
    }

    final List<PartnerInventoryItem> result = [];

    if (isPartnerOnly) {
      // Find partner details
      final partner = partnersList.firstWhere(
        (p) => p['id'] == userPartnerId,
        orElse: () => <String, dynamic>{'id': userPartnerId, 'company_name': 'My Hub', 'region': 'Regional'},
      );

      for (final prod in activeProducts) {
        final key = '${userPartnerId}_${prod['id']}';
        final invRecord = invMap[key];

        result.add(PartnerInventoryItem(
          id: invRecord?['id']?.toString() ?? 'syn_${userPartnerId}_${prod['id']}',
          productId: prod['id']?.toString() ?? '',
          productName: prod['name']?.toString() ?? 'Unknown Product',
          productSku: prod['sku']?.toString(),
          category: prod['category']?.toString(),
          salePrice: (prod['sale_price'] as num?)?.toDouble(),
          imageUrl: prod['image_url']?.toString(),
          partnerId: userPartnerId,
          partnerName: partner['company_name']?.toString() ?? 'My Hub',
          partnerRegion: partner['region']?.toString(),
          stockQuantity: (invRecord?['stock_quantity'] as num?)?.toInt() ?? 0,
          warehouseStock: (prod['stock_quantity'] as num?)?.toInt() ?? 0,
        ));
      }
    } else {
      // Admin / All Access view: show all partners and their catalog stock
      for (final partner in partnersList) {
        final pId = partner['id']?.toString() ?? '';
        final pName = partner['company_name']?.toString() ?? 'Partner Hub';
        final pRegion = partner['region']?.toString();

        for (final prod in activeProducts) {
          final prodId = prod['id']?.toString() ?? '';
          final key = '${pId}_$prodId';
          final invRecord = invMap[key];
          final qty = (invRecord?['stock_quantity'] as num?)?.toInt() ?? 0;

          result.add(PartnerInventoryItem(
            id: invRecord?['id']?.toString() ?? 'syn_${pId}_$prodId',
            productId: prodId,
            productName: prod['name']?.toString() ?? 'Unknown Product',
            productSku: prod['sku']?.toString(),
            category: prod['category']?.toString(),
            salePrice: (prod['sale_price'] as num?)?.toDouble(),
            imageUrl: prod['image_url']?.toString(),
            partnerId: pId,
            partnerName: pName,
            partnerRegion: pRegion,
            stockQuantity: qty,
            warehouseStock: (prod['stock_quantity'] as num?)?.toInt() ?? 0,
          ));
        }
      }
    }

    return result;
  }

  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() => _fetchPartnerInventory());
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
        'notes': notes ?? 'Restock requested via Partner Inventory',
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

      ref.invalidate(partnerInventoryProvider);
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
