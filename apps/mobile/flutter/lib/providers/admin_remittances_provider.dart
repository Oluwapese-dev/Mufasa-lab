import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class AdminRemittanceBatch {
  final String id;
  final String partnerId;
  final String partnerName;
  final String batchReference;
  final double totalAmount;
  final String status;
  final DateTime createdAt;

  AdminRemittanceBatch({
    required this.id,
    required this.partnerId,
    required this.partnerName,
    required this.batchReference,
    required this.totalAmount,
    required this.status,
    required this.createdAt,
  });

  factory AdminRemittanceBatch.fromJson(Map<String, dynamic> json) {
    return AdminRemittanceBatch(
      id: json['id'],
      partnerId: json['partner_id'],
      partnerName: json['logistics_partners'] != null ? json['logistics_partners']['company_name'] ?? 'Unknown' : 'Unknown',
      batchReference: json['batch_reference'],
      totalAmount: double.parse(json['total_amount'].toString()),
      status: json['status'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }
}

final adminRemittancesProvider = StreamProvider<List<AdminRemittanceBatch>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<AdminRemittanceBatch>> fetch() async {
    final response = await client
        .from('remittance_batches')
        .select('*, logistics_partners(company_name)')
        .order('created_at', ascending: false);
    return (response as List).map((json) => AdminRemittanceBatch.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('remittance_batches')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Admin remittances realtime subscription error: $e');
  }
});

class AdminRemittanceActionNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> updateBatchStatus(String batchId, String newStatus) async {
    state = true;
    try {
      // 1. Update the batch status
      await Supabase.instance.client
          .from('remittance_batches')
          .update({'status': newStatus})
          .eq('id', batchId);

      // 2. If approved, cascade update the orders tied to this batch
      if (newStatus == 'APPROVED') {
        await Supabase.instance.client
            .from('orders')
            .update({'remittance_status': 'REMITTED'})
            .eq('remittance_batch_id', batchId);
      }

      ref.invalidate(adminRemittancesProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final adminRemittanceActionProvider = NotifierProvider<AdminRemittanceActionNotifier, bool>(AdminRemittanceActionNotifier.new);
