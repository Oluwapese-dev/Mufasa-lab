import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/customer.dart';
import 'realtime_provider.dart';

final customersProvider = StreamProvider<List<Customer>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<Customer>> fetch() async {
    final response = await client
        .from('customers')
        .select('*')
        .order('created_at', ascending: false);
    return (response as List).map((json) => Customer.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('customers')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Customers realtime subscription error: $e');
  }
});

final totalCustomersProvider = Provider<int>((ref) {
  final customers = ref.watch(customersProvider).value ?? [];
  return customers.length;
});

final activeCustomersProvider = Provider<int>((ref) {
  final customers = ref.watch(customersProvider).value ?? [];
  return customers.where((c) => c.status == 'active').length;
});
