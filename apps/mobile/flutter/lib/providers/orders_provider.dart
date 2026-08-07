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
      } else if (authProfile.logisticsPartnerId != null) {
        query = query.eq('assigned_partner_id', authProfile.logisticsPartnerId!);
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

class AnalyticsFilterNotifier extends Notifier<String> {
  @override
  String build() => '7 Days';

  void setFilter(String filter) {
    state = filter;
  }
}

final analyticsFilterProvider = NotifierProvider<AnalyticsFilterNotifier, String>(() {
  return AnalyticsFilterNotifier();
});

final filteredOrdersProvider = Provider<List<Order>>((ref) {
  final allOrders = ref.watch(ordersProvider).value ?? [];
  final filter = ref.watch(analyticsFilterProvider);
  
  if (filter == 'Overall') return allOrders;

  final now = DateTime.now();
  DateTime cutoff;
  
  switch (filter) {
    case '7 Days': 
      cutoff = now.subtract(const Duration(days: 7)); 
      break;
    case '14 Days': 
      cutoff = now.subtract(const Duration(days: 14)); 
      break;
    case '1 Month': 
      cutoff = DateTime(now.year, now.month - 1, now.day, now.hour, now.minute); 
      break;
    case '6 Months': 
      cutoff = DateTime(now.year, now.month - 6, now.day, now.hour, now.minute); 
      break;
    case '1 Year': 
      cutoff = DateTime(now.year - 1, now.month, now.day, now.hour, now.minute); 
      break;
    default: 
      cutoff = now.subtract(const Duration(days: 7));
  }
  
  final cutoffMs = cutoff.millisecondsSinceEpoch;
  return allOrders.where((o) {
    if (o.createdAt == null) return true;
    return o.createdAt!.millisecondsSinceEpoch >= cutoffMs;
  }).toList();
});

// Filtered KPI Providers (for dynamic dashboard stats according to active filter)
final filteredTotalOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  return orders.length;
});

// Delivered Revenue / Delivered Earnings for the filtered period
final filteredDeliveredRevenueProvider = Provider<double>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  return orders.fold(0.0, (sum, order) {
    if (order.status?.toUpperCase() == 'DELIVERED') {
      return sum + (order.totalAmount ?? 0);
    }
    return sum;
  });
});

final filteredPendingOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  return orders.where((o) {
    final s = o.status?.toUpperCase();
    return s == 'NEW' || s == 'PENDING' || s == 'IN_TRANSIT' || s == 'SCHEDULED';
  }).length;
});

final filteredDeliveredOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  return orders.where((o) => o.status?.toUpperCase() == 'DELIVERED').length;
});

final filteredCancelledOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  return orders.where((o) => o.status?.toUpperCase() == 'CANCELLED').length;
});

final filteredSuccessRateProvider = Provider<double>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  if (orders.isEmpty) return 0.0;
  final delivered = orders.where((o) => o.status?.toUpperCase() == 'DELIVERED').length;
  return (delivered / orders.length) * 100;
});

// All-Time KPI providers for baseline tracking
final totalOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.length;
});

final totalDeliveredRevenueProvider = Provider<double>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.fold(0.0, (sum, order) {
    if (order.status?.toUpperCase() == 'DELIVERED') {
      return sum + (order.totalAmount ?? 0);
    }
    return sum;
  });
});

// Alias for backwards compatibility — always calculates strictly delivered earnings
final totalRevenueProvider = Provider<double>((ref) {
  return ref.watch(totalDeliveredRevenueProvider);
});

final pendingOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.where((o) {
    final s = o.status?.toUpperCase();
    return s == 'NEW' || s == 'PENDING' || s == 'IN_TRANSIT' || s == 'SCHEDULED';
  }).length;
});

final deliveredOrdersProvider = Provider<int>((ref) {
  final orders = ref.watch(ordersProvider).value ?? [];
  return orders.where((o) => o.status?.toUpperCase() == 'DELIVERED').length;
});

final dailyRevenueProvider = Provider<Map<DateTime, double>>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  final filter = ref.watch(analyticsFilterProvider);
  final Map<DateTime, double> revenueByTime = {};
  
  final isMonthly = filter == '6 Months' || filter == '1 Year' || filter == 'Overall';

  for (final order in orders) {
    if (order.status?.toUpperCase() == 'DELIVERED' && order.createdAt != null) {
      final orderDate = order.createdAt!.toLocal();
      DateTime groupKey;
      if (isMonthly) {
        groupKey = DateTime(orderDate.year, orderDate.month, 1);
      } else {
        groupKey = DateTime(orderDate.year, orderDate.month, orderDate.day);
      }
      
      revenueByTime[groupKey] = (revenueByTime[groupKey] ?? 0) + (order.totalAmount ?? 0);
    }
  }

  // If there are no orders, provide at least one point to avoid empty charts
  if (revenueByTime.isEmpty) {
    revenueByTime[DateTime.now()] = 0.0;
  }

  return revenueByTime;
});

final orderStatusDistributionProvider = Provider<Map<String, int>>((ref) {
  final orders = ref.watch(filteredOrdersProvider);
  final Map<String, int> distribution = {
    'NEW': 0,
    'PENDING': 0,
    'DELIVERED': 0,
    'CANCELLED': 0,
  };
  
  for (final order in orders) {
    final status = order.status?.toUpperCase();
    if (status != null && distribution.containsKey(status)) {
      distribution[status] = (distribution[status] ?? 0) + 1;
    } else if (status != null) {
      distribution[status] = 1;
    }
  }
  return distribution;
});
