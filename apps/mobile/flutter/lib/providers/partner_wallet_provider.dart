import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class WalletSummary {
  final double totalCollected;
  final double totalEarnings;
  final double netPayable;
  final double totalRemitted;

  WalletSummary({
    required this.totalCollected,
    required this.totalEarnings,
    required this.netPayable,
    required this.totalRemitted,
  });
}

class PartnerRemittance {
  final String id;
  final double totalAmount;
  final String? batchReference;
  final String? status;
  final DateTime? createdAt;

  PartnerRemittance({
    required this.id,
    required this.totalAmount,
    this.batchReference,
    this.status,
    this.createdAt,
  });

  factory PartnerRemittance.fromJson(Map<String, dynamic> json) {
    return PartnerRemittance(
      id: json['id'],
      totalAmount: double.tryParse(json['total_amount'].toString()) ?? 0.0,
      batchReference: json['batch_reference'],
      status: json['status'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
    );
  }
}

final partnerRemittancesProvider = StreamProvider<List<PartnerRemittance>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<PartnerRemittance>> fetch() async {
    final authProfile = await ref.read(authProfileProvider.future);
    String? partnerId = authProfile.logisticsPartnerId;

    if (partnerId == null) {
      final user = client.auth.currentUser;
      if (user != null) {
        final partnerRes = await client
            .from('logistics_partners')
            .select('id')
            .eq('auth_user_id', user.id)
            .maybeSingle();
        partnerId = partnerRes?['id'] as String?;
      }
    }

    var query = client
        .from('remittance_batches')
        .select()
        .order('created_at', ascending: false);

    if (partnerId != null) {
      query = query.eq('partner_id', partnerId);
    }

    final response = await query;
    return (response as List).map((json) => PartnerRemittance.fromJson(json)).toList();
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
    print('Partner remittances realtime subscription error: $e');
  }
});

final partnerWalletSummaryProvider = StreamProvider<WalletSummary>((ref) {
  final controller = StreamController<WalletSummary>();
  final client = Supabase.instance.client;

  Future<void> fetchAndYield() async {
    try {
      final authProfile = await ref.read(authProfileProvider.future);
      String? partnerId = authProfile.logisticsPartnerId;

      if (partnerId == null) {
        final user = client.auth.currentUser;
        if (user != null) {
          final partnerRes = await client
              .from('logistics_partners')
              .select('id')
              .eq('auth_user_id', user.id)
              .maybeSingle();
          partnerId = partnerRes?['id'] as String?;
        }
      }

      // Calculate unremitted DELIVERED orders
      var unremittedQuery = client
          .from('orders')
          .select('total_amount, delivery_fee')
          .eq('status', 'DELIVERED')
          .isFilter('remittance_batch_id', null);

      if (partnerId != null) {
        unremittedQuery = unremittedQuery.eq('assigned_partner_id', partnerId);
      }

      final unremittedOrdersRes = await unremittedQuery;

      double collected = 0;
      double earnings = 0;
      for (var order in (unremittedOrdersRes as List)) {
        collected += (order['total_amount'] ?? 0).toDouble();
        earnings += (order['delivery_fee'] ?? 0).toDouble();
      }
      
      double netPayable = collected - earnings;

      // Calculate Total Remitted (APPROVED batches)
      var remittedBatchesQuery = client
          .from('remittance_batches')
          .select('total_amount')
          .eq('status', 'APPROVED');

      if (partnerId != null) {
        remittedBatchesQuery = remittedBatchesQuery.eq('partner_id', partnerId);
      }

      final remittedBatchesRes = await remittedBatchesQuery;

      double totalRemitted = 0;
      for (var batch in (remittedBatchesRes as List)) {
        totalRemitted += (batch['total_amount'] ?? 0).toDouble();
      }

      controller.add(WalletSummary(
        totalCollected: collected,
        totalEarnings: earnings,
        netPayable: netPayable > 0 ? netPayable : 0,
        totalRemitted: totalRemitted,
      ));
    } catch (_) {}
  }

  // Initial fetch
  fetchAndYield();

  // Listen to both tables inline
  final ordersSub = client.from('orders').stream(primaryKey: ['id']).listen(
    (_) => fetchAndYield(),
    onError: (err) {
      print('Orders wallet stream error: $err');
    },
  );
  final remittanceSub = client.from('remittance_batches').stream(primaryKey: ['id']).listen(
    (_) => fetchAndYield(),
    onError: (err) {
      print('Remittance wallet stream error: $err');
    },
  );

  ref.onDispose(() {
    ordersSub.cancel();
    remittanceSub.cancel();
    controller.close();
  });

  return controller.stream;
});

class RemittanceNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> submitRemittance(double amount, String reference) async {
    state = true;
    try {
      final authProfile = await ref.read(authProfileProvider.future);
      final partnerId = authProfile.logisticsPartnerId;
      if (partnerId == null) throw Exception("Not a partner");

      // 1. Create the batch
      final batchRes = await Supabase.instance.client.from('remittance_batches').insert({
        'partner_id': partnerId,
        'total_amount': amount,
        'batch_reference': reference,
        'status': 'PENDING'
      }).select().single();

      final batchId = batchRes['id'];

      // 2. Link unremitted orders to this batch
      await Supabase.instance.client
          .from('orders')
          .update({
            'remittance_batch_id': batchId,
            'remittance_status': 'PENDING'
          })
          .eq('assigned_partner_id', partnerId)
          .eq('status', 'DELIVERED')
          .isFilter('remittance_batch_id', null);

      ref.invalidate(partnerRemittancesProvider);
      ref.invalidate(partnerWalletSummaryProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final remittanceActionProvider = NotifierProvider<RemittanceNotifier, bool>(RemittanceNotifier.new);
