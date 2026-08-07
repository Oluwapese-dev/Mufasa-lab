import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/product.dart';
import '../models/logistics_partner.dart';
import '../models/location.dart';
import '../models/partner_inventory.dart';
import '../models/category.dart';
import '../models/product_type.dart';
import '../models/inventory_movement.dart';
import '../services/local_database_service.dart';
import '../services/sync_service.dart';
import 'realtime_provider.dart';

final categoriesProvider = AsyncNotifierProvider<CategoriesNotifier, List<Category>>(() {
  return CategoriesNotifier();
});

class CategoriesNotifier extends AsyncNotifier<List<Category>> {
  @override
  Future<List<Category>> build() async {
    final response = await Supabase.instance.client
        .from('categories')
        .select()
        .order('name');
    return (response as List).map((json) => Category.fromJson(json)).toList();
  }
}

final productTypesProvider = AsyncNotifierProvider<ProductTypesNotifier, List<ProductType>>(() {
  return ProductTypesNotifier();
});

class ProductTypesNotifier extends AsyncNotifier<List<ProductType>> {
  @override
  Future<List<ProductType>> build() async {
    final response = await Supabase.instance.client
        .from('product_types')
        .select()
        .order('name');
    return (response as List).map((json) => ProductType.fromJson(json)).toList();
  }
}

final productsProvider = AsyncNotifierProvider<ProductsNotifier, List<Product>>(() {
  return ProductsNotifier();
});

class ProductsNotifier extends AsyncNotifier<List<Product>> {
  @override
  Future<List<Product>> build() async {
    final client = Supabase.instance.client;

    final subscription = client
        .from('products')
        .stream(primaryKey: ['id'])
        .listen(
          (_) async {
            try {
              final freshData = await _fetchProducts();
              state = AsyncData(freshData);
            } catch (_) {}
          },
          onError: (err) {
            // Gracefully catch realtime subscription errors (e.g. realtime disabled)
            print('Products realtime stream error: $err');
          },
        );

    ref.onDispose(() {
      subscription.cancel();
    });

    return _fetchProducts();
  }

  Future<List<Product>> _fetchProducts() async {
    final localDb = LocalDatabaseService();
    final syncService = SyncService();
    
    // Attempt to load from cache first for fast offline access
    List<Product> cachedProducts = await localDb.getCachedProducts();
    
    bool hasInternet = await syncService.hasInternet();
    
    if (!hasInternet && cachedProducts.isNotEmpty) {
      return cachedProducts;
    }

    try {
      final response = await Supabase.instance.client
          .from('products')
          .select()
          .eq('is_active', true)
          .order('name');
          
      final fetchedProducts = (response as List).map((json) => Product.fromJson(json)).toList();
      
      // Update cache
      await localDb.cacheProducts(fetchedProducts);
      
      return fetchedProducts;
    } catch (e) {
      // Fallback to cache if request fails
      if (cachedProducts.isNotEmpty) return cachedProducts;
      rethrow;
    }
  }
}

final locationsProvider = AsyncNotifierProvider<LocationsNotifier, List<Location>>(() {
  return LocationsNotifier();
});

class LocationsNotifier extends AsyncNotifier<List<Location>> {
  @override
  Future<List<Location>> build() async {
    final response = await Supabase.instance.client
        .from('locations')
        .select()
        .order('name');
    return (response as List).map((json) => Location.fromJson(json)).toList();
  }
}

final logisticsPartnersProvider = AsyncNotifierProvider<LogisticsPartnersNotifier, List<LogisticsPartner>>(() {
  return LogisticsPartnersNotifier();
});

class LogisticsPartnersNotifier extends AsyncNotifier<List<LogisticsPartner>> {
  @override
  Future<List<LogisticsPartner>> build() async {
    final response = await Supabase.instance.client
        .from('logistics_partners')
        .select()
        .order('company_name');
    return (response as List)
        .map((json) => LogisticsPartner.fromJson(json))
        .toList();
  }

  Future<void> addPartner(LogisticsPartner partner) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      final partnerJson = {
        'company_name': partner.companyName,
        'region': partner.region,
        'contact_name': partner.contactName,
        'contact_phone': partner.contactPhone,
        'contact_email': partner.contactEmail,
        'covered_locations': partner.coveredLocations ?? [],
        'status': partner.status ?? 'ACTIVE',
      };
      await client.from('logistics_partners').insert(partnerJson);
      return _fetchPartners();
    });
  }

  Future<void> updatePartner(LogisticsPartner partner) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      final partnerJson = {
        'company_name': partner.companyName,
        'region': partner.region,
        'contact_name': partner.contactName,
        'contact_phone': partner.contactPhone,
        'contact_email': partner.contactEmail,
        'covered_locations': partner.coveredLocations ?? [],
        'status': partner.status,
      };
      await client
          .from('logistics_partners')
          .update(partnerJson)
          .eq('id', partner.id);
      return _fetchPartners();
    });
  }

  Future<void> deletePartner(String id) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      await client.from('logistics_partners').delete().eq('id', id);
      return _fetchPartners();
    });
  }

  Future<List<LogisticsPartner>> _fetchPartners() async {
    final response = await Supabase.instance.client
        .from('logistics_partners')
        .select()
        .order('company_name');
    return (response as List)
        .map((json) => LogisticsPartner.fromJson(json))
        .toList();
  }
}

final partnerInventoriesProvider = AsyncNotifierProvider<PartnerInventoriesNotifier, List<PartnerInventory>>(() {
  return PartnerInventoriesNotifier();
});

class PartnerInventoriesNotifier extends AsyncNotifier<List<PartnerInventory>> {
  @override
  Future<List<PartnerInventory>> build() async {
    final response = await Supabase.instance.client
        .from('partner_inventory')
        .select();
    return (response as List)
        .map((json) => PartnerInventory.fromJson(json))
        .toList();
  }
}

final inventoryMovementsProvider = AsyncNotifierProvider<InventoryMovementsNotifier, List<InventoryMovement>>(() {
  return InventoryMovementsNotifier();
});

class InventoryMovementsNotifier extends AsyncNotifier<List<InventoryMovement>> {
  @override
  Future<List<InventoryMovement>> build() async {
    final response = await Supabase.instance.client
        .from('inventory_movements')
        .select('*, products(name)')
        .order('created_at', ascending: false);
        
    return (response as List).map((json) => InventoryMovement.fromJson(json)).toList();
  }
}

final warehouseActionsProvider = AsyncNotifierProvider<WarehouseActionsNotifier, void>(() {
  return WarehouseActionsNotifier();
});

class WarehouseActionsNotifier extends AsyncNotifier<void> {
  @override
  Future<void> build() async {}

  Future<void> createProduct(Product product) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      
      final productJson = product.toJson();
      productJson.remove('id'); // Ensure no empty ID is sent
      productJson.remove('created_at');
      productJson.remove('updated_at');

      final inserted = await client.from('products').insert(productJson).select().single();
      
      await client.from('inventory_movements').insert({
        'product_id': inserted['id'],
        'type': 'CREATE',
        'quantity': inserted['stock_quantity'] ?? 0,
        'location': 'HUB',
        'reference': 'Product created'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }

  Future<void> updateProduct(Product product) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      
      final updates = product.toJson();
      updates.remove('created_at');
      updates.remove('updated_at');
      updates.remove('id');

      await client
          .from('products')
          .update(updates)
          .eq('id', product.id);
          
      await client.from('inventory_movements').insert({
        'product_id': product.id,
        'type': 'EDIT',
        'quantity': product.stockQuantity,
        'location': 'HUB',
        'reference': 'Product details updated'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }

  Future<void> archiveProduct(String productId) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      await client
          .from('products')
          .update({'is_active': false})
          .eq('id', productId);
          
      await client.from('inventory_movements').insert({
        'product_id': productId,
        'type': 'ARCHIVE',
        'quantity': 0,
        'location': 'HUB',
        'reference': 'Product archived'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }

  Future<void> transferStock(String productId, String partnerId, int quantity) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      
      final productRes = await client
          .from('products')
          .select('stock_quantity')
          .eq('id', productId)
          .single();
          
      final hubStock = productRes['stock_quantity'] as int;
      if (hubStock < quantity) {
        throw Exception('Not enough stock in the Hub.');
      }

      await client
          .from('products')
          .update({'stock_quantity': hubStock - quantity})
          .eq('id', productId);
          
      final partnerInvRes = await client
          .from('partner_inventory')
          .select()
          .eq('logistics_partner_id', partnerId)
          .eq('product_id', productId)
          .maybeSingle();
          
      if (partnerInvRes == null) {
        await client.from('partner_inventory').insert({
          'logistics_partner_id': partnerId,
          'product_id': productId,
          'stock_quantity': quantity,
        });
      } else {
        final currentPartnerStock = partnerInvRes['stock_quantity'] as int;
        await client
            .from('partner_inventory')
            .update({'stock_quantity': currentPartnerStock + quantity})
            .eq('id', partnerInvRes['id']);
      }
      
      await client.from('stock_transfer_requests').insert({
        'hub_id': partnerId, 
        'product_id': productId,
        'quantity': quantity,
        'status': 'COMPLETED',
        'notes': 'Manual UI Transfer'
      });
      
      await client.from('inventory_movements').insert({
        'product_id': productId,
        'type': 'TRANSFER',
        'quantity': quantity,
        'location': partnerId,
        'reference': 'Transfer to Partner'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(partnerInventoriesProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }

  Future<void> recallStock(String productId, String partnerId, int quantity) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final client = Supabase.instance.client;
      
      final partnerInvRes = await client
          .from('partner_inventory')
          .select()
          .eq('logistics_partner_id', partnerId)
          .eq('product_id', productId)
          .maybeSingle();
          
      if (partnerInvRes == null || partnerInvRes['stock_quantity'] < quantity) {
        throw Exception('Not enough stock at Partner.');
      }
      
      final currentPartnerStock = partnerInvRes['stock_quantity'] as int;
      await client
          .from('partner_inventory')
          .update({'stock_quantity': currentPartnerStock - quantity})
          .eq('id', partnerInvRes['id']);

      final productRes = await client
          .from('products')
          .select('stock_quantity')
          .eq('id', productId)
          .single();
          
      final hubStock = productRes['stock_quantity'] as int;
      await client
          .from('products')
          .update({'stock_quantity': hubStock + quantity})
          .eq('id', productId);
      
      await client.from('inventory_movements').insert({
        'product_id': productId,
        'type': 'RECALL',
        'quantity': quantity,
        'location': partnerId,
        'reference': 'Recalled from Partner to Hub'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(partnerInventoriesProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }

  Future<void> adjustStock(String productId, String type, int quantity, String? notes) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final syncService = SyncService();
      final localDb = LocalDatabaseService();
      
      bool hasInternet = await syncService.hasInternet();
      
      if (!hasInternet) {
        // Offline: Queue it and tentatively update cache
        await localDb.queueAction('ADJUST_STOCK', {
          'product_id': productId,
          'type': type,
          'quantity': quantity,
          'notes': notes,
        });
        
        // Very rudimentary local optimistic update
        // In a full implementation, you'd calculate current local stock
        return;
      }
      
      // Online: Direct to Supabase
      final client = Supabase.instance.client;
      
      final productRes = await client
          .from('products')
          .select('stock_quantity')
          .eq('id', productId)
          .single();
          
      final hubStock = productRes['stock_quantity'] as int;
      if (type == 'OUT' && hubStock < quantity) {
        throw Exception('Not enough stock to deduct.');
      }

      final newStock = type == 'IN' ? hubStock + quantity : hubStock - quantity;

      await client
          .from('products')
          .update({'stock_quantity': newStock})
          .eq('id', productId);
          
      await client.from('inventory_movements').insert({
        'product_id': productId,
        'type': type,
        'quantity': quantity,
        'location': 'HUB',
        'reference': notes ?? 'Manual UI Adjustment'
      });

      ref.invalidate(productsProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }
}