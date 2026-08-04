import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/order.dart';

final ordersProvider = FutureProvider<List<Order>>((ref) async {
  final response = await Supabase.instance.client
      .from('orders')
      .select('*, customers(*), order_items(*), call_reps(name)')
      .order('created_at', ascending: false);

  return (response as List).map((json) => Order.fromJson(json)).toList();
});

// Derived provider for Dashboard KPIs
final totalOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.length;
});

final totalRevenueProvider = Provider<double>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.fold(0.0, (sum, order) {
    if (order.status != 'CANCELLED') {
      return sum + (order.totalAmount ?? 0);
    }
    return sum;
  });
});

final pendingOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.where((o) => o.status == 'NEW' || o.status == 'PENDING').length;
});
