import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';

class PartnerAnalytics {
  final int totalDelivered;
  final int totalFailed;
  final double successRate;
  final double estimatedEarnings;

  PartnerAnalytics({
    required this.totalDelivered,
    required this.totalFailed,
    required this.successRate,
    required this.estimatedEarnings,
  });
}

final partnerAnalyticsProvider = FutureProvider<PartnerAnalytics>((ref) async {
  final authProfile = await ref.watch(authProfileProvider.future);
  final partnerId = authProfile.logisticsPartnerId;

  if (partnerId == null) {
    return PartnerAnalytics(
      totalDelivered: 0,
      totalFailed: 0,
      successRate: 0,
      estimatedEarnings: 0,
    );
  }

  // Fetch orders for this partner that are either DELIVERED or FAILED
  final response = await Supabase.instance.client
      .from('orders')
      .select('status, delivery_fee')
      .eq('assigned_partner_id', partnerId)
      .inFilter('status', ['DELIVERED', 'FAILED_DELIVERY', 'RETURNED']);

  int delivered = 0;
  int failed = 0;
  double earnings = 0;

  for (var order in (response as List)) {
    if (order['status'] == 'DELIVERED') {
      delivered++;
      earnings += (order['delivery_fee'] ?? 0).toDouble();
    } else {
      failed++;
    }
  }

  final total = delivered + failed;
  final successRate = total > 0 ? (delivered / total) * 100 : 0.0;

  return PartnerAnalytics(
    totalDelivered: delivered,
    totalFailed: failed,
    successRate: successRate,
    estimatedEarnings: earnings,
  );
});
