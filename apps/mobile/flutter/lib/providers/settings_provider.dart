import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

final overdueThresholdProvider = FutureProvider<int>((ref) async {
  try {
    final response = await Supabase.instance.client
        .from('platform_settings')
        .select('value')
        .eq('key', 'overdue_delivery_threshold_hours')
        .maybeSingle();

    if (response != null && response['value'] != null) {
      return int.tryParse(response['value'].toString()) ?? 24;
    }
  } catch (e) {
    // Return default 24 hours on error
  }
  return 24;
});

final abandonedThresholdProvider = FutureProvider<int>((ref) async {
  try {
    final response = await Supabase.instance.client
        .from('platform_settings')
        .select('value')
        .eq('key', 'abandoned_order_threshold_minutes')
        .maybeSingle();

    if (response != null && response['value'] != null) {
      return int.tryParse(response['value'].toString()) ?? 30;
    }
  } catch (e) {
    // Return default 30 minutes on error
  }
  return 30;
});
