import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/inventory_item.dart';
import '../models/stock_transaction.dart';
import '../models/partner.dart';

final partnersProvider = FutureProvider<List<Partner>>((ref) async {
  final response = await Supabase.instance.client
      .from('partners')
      .select()
      .order('name', ascending: true);
  return (response as List).map((json) => Partner.fromJson(json)).toList();
});

final inventoryProvider = AsyncNotifierProvider<InventoryNotifier, List<InventoryItem>>(() {
  return InventoryNotifier();
});

class InventoryNotifier extends AsyncNotifier<List<InventoryItem>> {
  @override
  FutureOr<List<InventoryItem>> build() async {
    return _fetchInventory();
  }

  Future<List<InventoryItem>> _fetchInventory() async {
    final response = await Supabase.instance.client
        .from('inventory_items')
        .select()
        .order('name', ascending: true);
        
    return (response as List).map((e) => InventoryItem.fromJson(e)).toList();
  }

  Future<void> fetchInventory() async {
    state = const AsyncValue.loading();
    try {
      final items = await _fetchInventory();
      state = AsyncValue.data(items);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> addInventoryItem(InventoryItem item) async {
    await Supabase.instance.client.from('inventory_items').insert(item.toJson());
    await fetchInventory();
  }
  
  Future<void> updateInventoryItem(InventoryItem item) async {
    await Supabase.instance.client
        .from('inventory_items')
        .update(item.toJson())
        .eq('id', item.id);
    await fetchInventory();
  }

  Future<void> deleteInventoryItem(String id) async {
    await Supabase.instance.client.from('inventory_items').delete().eq('id', id);
    await fetchInventory();
  }

  Future<void> recordStockTransaction(StockTransaction transaction) async {
    final user = Supabase.instance.client.auth.currentUser;
    final t = StockTransaction(
      id: transaction.id,
      itemId: transaction.itemId,
      transferToItemId: transaction.transferToItemId,
      transactionType: transaction.transactionType,
      quantity: transaction.quantity,
      notes: transaction.notes,
      createdBy: user?.id,
    );
    
    await Supabase.instance.client.from('stock_transactions').insert(t.toJson());
    await fetchInventory();
  }
}