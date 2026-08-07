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

final dailyRevenueProvider = Provider<Map<DateTime, double>>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  final Map<DateTime, double> revenueByDay = {};
  
  // Initialize last 7 days with 0
  final now = DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  for (int i = 6; i >= 0; i--) {
    final day = today.subtract(Duration(days: i));
    revenueByDay[day] = 0.0;
  }

  for (final order in orders) {
    if (order.status == 'DELIVERED' && order.createdAt != null) {
      final orderDate = order.createdAt!.toLocal();
      final orderDay = DateTime(orderDate.year, orderDate.month, orderDate.day);
      if (revenueByDay.containsKey(orderDay)) {
        revenueByDay[orderDay] = (revenueByDay[orderDay] ?? 0) + (order.totalAmount ?? 0);
      }
    }
  }
  return revenueByDay;
});

final orderStatusDistributionProvider = Provider<Map<String, int>>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  final Map<String, int> distribution = {
    'NEW': 0,
    'PENDING': 0,
    'DELIVERED': 0,
    'CANCELLED': 0,
  };
  
  for (final order in orders) {
    final status = order.status;
    if (status != null && distribution.containsKey(status)) {
      distribution[status] = (distribution[status] ?? 0) + 1;
    } else if (status != null) {
        distribution[status] = 1;
    }
  }
  return distribution;
});
