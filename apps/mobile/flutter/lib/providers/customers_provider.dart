import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/customer.dart';

final customersProvider = FutureProvider<List<Customer>>((ref) async {
  final response = await Supabase.instance.client
      .from('customers')
      .select('*')
      .order('created_at', ascending: false);

  return (response as List).map((json) => Customer.fromJson(json)).toList();
});

final totalCustomersProvider = Provider<int>((ref) {
  final customers = ref.watch(customersProvider).value ?? [];
  return customers.length;
});

final activeCustomersProvider = Provider<int>((ref) {
  final customers = ref.watch(customersProvider).value ?? [];
  return customers.where((c) => c.status == 'active').length;
});
