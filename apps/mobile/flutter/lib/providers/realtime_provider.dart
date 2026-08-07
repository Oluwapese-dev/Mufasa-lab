import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

// Stream providers that listen to table updates to trigger automatic live reload of FutureProviders/AsyncNotifiers

final ordersRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('orders')
      .stream(primaryKey: ['id']);
});

final customersRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('customers')
      .stream(primaryKey: ['id']);
});

final remittanceBatchesRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('remittance_batches')
      .stream(primaryKey: ['id']);
});

final partnerInventoryRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('partner_inventory')
      .stream(primaryKey: ['id']);
});

final auditLogsRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('audit_logs')
      .stream(primaryKey: ['id']);
});

final productsRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('products')
      .stream(primaryKey: ['id']);
});

final staffProfilesRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('staff_profiles')
      .stream(primaryKey: ['id']);
});

final stockRequestsRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('stock_requests')
      .stream(primaryKey: ['id']);
});

final ridersRealtimeProvider = StreamProvider<List<Map<String, dynamic>>>((ref) {
  return Supabase.instance.client
      .from('riders')
      .stream(primaryKey: ['id']);
});
