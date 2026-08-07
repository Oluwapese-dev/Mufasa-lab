import 'package:flutter/material.dart';

class RFMResult {
  final String segment;
  final Color color;
  final String icon;

  const RFMResult({
    required this.segment,
    required this.color,
    required this.icon,
  });
}

RFMResult calculateRFMSegment(
  String? lastOrderDate,
  int? totalOrders,
  double? ltv,
) {
  if (lastOrderDate == null || totalOrders == null || totalOrders == 0) {
    return const RFMResult(
      segment: 'Unsegmented',
      color: Color(0xFF94A3B8),
      icon: '?',
    );
  }

  final daysSince =
      DateTime.now().difference(DateTime.parse(lastOrderDate)).inDays;
  final f = totalOrders;
  final m = ltv ?? 0;

  if (daysSince <= 30 && f >= 3 && m >= 500) {
    return const RFMResult(
      segment: 'Champions',
      color: Color(0xFF8B5CF6),
      icon: '👑',
    );
  }
  if (daysSince <= 60 && f >= 2) {
    return const RFMResult(
      segment: 'Loyal Customers',
      color: Color(0xFF10B981),
      icon: '💎',
    );
  }
  if (daysSince > 60 && daysSince <= 90 && f >= 2) {
    return const RFMResult(
      segment: 'Needs Attention',
      color: Color(0xFFF59E0B),
      icon: '⚠️',
    );
  }
  if (daysSince > 90 && f >= 2) {
    return const RFMResult(
      segment: 'At Risk',
      color: Color(0xFFF97316),
      icon: '🚨',
    );
  }
  if (daysSince > 90 && f == 1) {
    return const RFMResult(
      segment: 'Hibernating',
      color: Color(0xFF64748B),
      icon: '💤',
    );
  }
  if (daysSince <= 30 && f == 1) {
    return const RFMResult(
      segment: 'New Customers',
      color: Color(0xFF3B82F6),
      icon: '🌟',
    );
  }
  return const RFMResult(
    segment: 'Unsegmented',
    color: Color(0xFF94A3B8),
    icon: '?',
  );
}
