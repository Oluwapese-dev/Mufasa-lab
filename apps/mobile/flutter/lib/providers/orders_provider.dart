import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/order.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

final ordersProvider = StreamProvider<List<Order>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<Order>> fetch() async {
    final authProfile = await ref.read(authProfileProvider.future);
    
    var query = client
        .from('orders')
        .select('*, customers(*), order_items(*), call_reps(name), logistics_partners!orders_assigned_partner_id_fkey(company_name)');

    if (!authProfile.isAllAccess) {
      if (authProfile.role == 'CALL_CENTER_AGENT') {
        if (authProfile.callRepId != null) {
          query = query.eq('assigned_call_rep_id', authProfile.callRepId!);
        } else {
          // Return nothing if agent has no call rep profile
          query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      } else {
         query = query.eq('id', '00000000-0000-0000-0000-000000000000');
      }
    }

    final response = await query.order('created_at', ascending: false);
    return (response as List).map((json) => Order.fromJson(json)).toList();
  }

  // Yield initial data
  yield await fetch();

  // Listen to Postgres changes to fetch and yield updated data in-place
  try {
    final realtimeStream = client
        .from('orders')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {
        // Suppress errors during stream fetch to keep subscription alive
      }
    }
  } catch (e) {
    // Gracefully handle realtime subscription errors
    print('Orders realtime subscription error: $e');
  }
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
