import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/product.dart';
import '../models/category.dart';
import '../models/product_type.dart';
import '../models/inventory_movement.dart';

final _client = Supabase.instance.client;

final productsProvider = FutureProvider<List<Product>>((ref) async {
  final response = await _client
      .from('products')
      .select()
      .eq('is_active', true)
      .order('created_at', ascending: false);
      
  return (response as List).map((json) => Product.fromJson(json)).toList();
});

final categoriesProvider = FutureProvider<List<Category>>((ref) async {
  final response = await _client
      .from('categories')
      .select()
      .order('name');
  return (response as List).map((json) => Category.fromJson(json)).toList();
});

final productTypesProvider = FutureProvider<List<ProductType>>((ref) async {
  final response = await _client
      .from('product_types')
      .select()
      .order('name');
  return (response as List).map((json) => ProductType.fromJson(json)).toList();
});

final inventoryMovementsProvider = FutureProvider<List<InventoryMovement>>((ref) async {
  final response = await _client
      .from('inventory_movements')
      .select('*, products(name)')
      .order('created_at', ascending: false);
      
  return (response as List).map((json) => InventoryMovement.fromJson(json)).toList();
});

class WarehouseActionsNotifier extends AsyncNotifier<void> {
  @override
  Future<void> build() async {}

  Future<void> createProduct(Product product) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final json = product.toJson();
      json.remove('created_at');
      json.remove('updated_at');
      await _client.from('products').insert(json);
      ref.invalidate(productsProvider);
    });
  }

  Future<void> updateProduct(Product product) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final updates = product.toJson();
      updates.remove('created_at');
      updates.remove('updated_at');
      updates.remove('id');
      await _client.from('products').update(updates).eq('id', product.id);
      ref.invalidate(productsProvider);
    });
  }

  Future<void> archiveProduct(String id) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      await _client.from('products').update({'is_active': false}).eq('id', id);
      ref.invalidate(productsProvider);
    });
  }

  Future<void> adjustStock(Product product, int amount, String type, String reason) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      int currentStock = product.stockQuantity;
      int newStock = type == 'IN' ? currentStock + amount : currentStock - amount;
      
      if (newStock < 0) throw Exception("Insufficient stock");

      await _client.from('products').update({'stock_quantity': newStock}).eq('id', product.id);
      
      await _client.from('inventory_movements').insert({
        'product_id': product.id,
        'type': type,
        'quantity': amount,
        'location': 'HUB',
        'reference': reason,
      });

      ref.invalidate(productsProvider);
      ref.invalidate(inventoryMovementsProvider);
    });
  }
}

final warehouseActionsProvider = AsyncNotifierProvider<WarehouseActionsNotifier, void>(() {
  return WarehouseActionsNotifier();
});