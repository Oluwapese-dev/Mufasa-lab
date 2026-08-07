import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';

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
  final double amountRemitted;
  final double deliveryChargesDeducted;
  final String? reference;
  final String? status;
  final DateTime? createdAt;

  PartnerRemittance({
    required this.id,
    required this.amountRemitted,
    required this.deliveryChargesDeducted,
    this.reference,
    this.status,
    this.createdAt,
  });

  factory PartnerRemittance.fromJson(Map<String, dynamic> json) {
    return PartnerRemittance(
      id: json['id'],
      amountRemitted: json['amount_remitted']?.toDouble() ?? 0.0,
      deliveryChargesDeducted: json['delivery_charges_deducted']?.toDouble() ?? 0.0,
      reference: json['reference'],
      status: json['status'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
    );
  }
}

final partnerRemittancesProvider = FutureProvider<List<PartnerRemittance>>((ref) async {
  final authProfile = await ref.watch(authProfileProvider.future);
  final partnerId = authProfile.logisticsPartnerId;

  if (partnerId == null) return [];

  final response = await Supabase.instance.client
      .from('partner_remittances')
      .select()
      .eq('partner_id', partnerId)
      .order('created_at', ascending: false);

  return (response as List).map((json) => PartnerRemittance.fromJson(json)).toList();
});

final partnerWalletSummaryProvider = FutureProvider<WalletSummary>((ref) async {
  final authProfile = await ref.watch(authProfileProvider.future);
  final partnerId = authProfile.logisticsPartnerId;

  if (partnerId == null) {
    return WalletSummary(totalCollected: 0, totalEarnings: 0, netPayable: 0, totalRemitted: 0);
  }

  // 1. Calculate Total Collected and Total Earnings from DELIVERED orders
  final ordersRes = await Supabase.instance.client
      .from('orders')
      .select('total_amount, delivery_fee')
      .eq('assigned_partner_id', partnerId)
      .eq('status', 'DELIVERED');

  double collected = 0;
  double earnings = 0;
  for (var order in (ordersRes as List)) {
    collected += (order['total_amount'] ?? 0).toDouble();
    earnings += (order['delivery_fee'] ?? 0).toDouble();
  }

  // 2. Calculate Total Remitted
  final remittancesRes = await Supabase.instance.client
      .from('partner_remittances')
      .select('amount_remitted, delivery_charges_deducted')
      .eq('partner_id', partnerId)
      .eq('status', 'VERIFIED'); // Only count verified remittances

  double remitted = 0;
  double deductedFromRemittances = 0;
  for (var rem in (remittancesRes as List)) {
    remitted += (rem['amount_remitted'] ?? 0).toDouble();
    deductedFromRemittances += (rem['delivery_charges_deducted'] ?? 0).toDouble();
  }

  // The net payable is what they have collected MINUS what they have earned, MINUS what they already remitted.
  // Wait, if they remitted "amount_remitted", that reduces the net payable.
  double netPayable = collected - earnings - remitted;

  return WalletSummary(
    totalCollected: collected,
    totalEarnings: earnings,
    netPayable: netPayable > 0 ? netPayable : 0,
    totalRemitted: remitted,
  );
});

class RemittanceNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> submitRemittance(double amount, double deductedEarnings, String reference) async {
    state = true;
    try {
      final authProfile = await ref.read(authProfileProvider.future);
      final partnerId = authProfile.logisticsPartnerId;
      if (partnerId == null) throw Exception("Not a partner");

      await Supabase.instance.client.from('partner_remittances').insert({
        'partner_id': partnerId,
        'amount_remitted': amount,
        'delivery_charges_deducted': deductedEarnings,
        'reference': reference,
        'status': 'PENDING'
      });

      ref.invalidate(partnerRemittancesProvider);
      ref.invalidate(partnerWalletSummaryProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final remittanceActionProvider = NotifierProvider<RemittanceNotifier, bool>(() {
  return RemittanceNotifier();
});
