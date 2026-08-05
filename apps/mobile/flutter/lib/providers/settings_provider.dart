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

final platformSettingsProvider = FutureProvider<Map<String, String>>((ref) async {
  final response = await Supabase.instance.client
      .from('platform_settings')
      .select('key, value');
      
  final settingsMap = <String, String>{};
  for (var row in (response as List)) {
    settingsMap[row['key']] = row['value']?.toString() ?? '';
  }
  return settingsMap;
});

class SettingsUpdateNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> updateSettings(Map<String, String> newSettings, Ref extRef) async {
    state = true;
    try {
      for (var entry in newSettings.entries) {
        await Supabase.instance.client
            .from('platform_settings')
            .upsert({
              'key': entry.key,
              'value': entry.value,
              'updated_at': DateTime.now().toIso8601String()
            }, onConflict: 'key');
      }
      extRef.invalidate(platformSettingsProvider);
      extRef.invalidate(overdueThresholdProvider);
      extRef.invalidate(abandonedThresholdProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final settingsUpdateProvider = NotifierProvider<SettingsUpdateNotifier, bool>(() {
  return SettingsUpdateNotifier();
});
