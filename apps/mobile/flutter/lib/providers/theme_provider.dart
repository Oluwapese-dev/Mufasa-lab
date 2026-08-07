import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

final sharedPrefsProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError(),
);

final themeProvider = NotifierProvider<ThemeNotifier, ThemeMode>(() {
  return ThemeNotifier();
});

class ThemeNotifier extends Notifier<ThemeMode> {
  @override
  ThemeMode build() {
    final prefs = ref.watch(sharedPrefsProvider);
    final isDark = prefs.getBool('isDark') ?? true; // Default to dark mode
    return isDark ? ThemeMode.dark : ThemeMode.light;
  }

  void toggle() {
    final prefs = ref.read(sharedPrefsProvider);
    state = state == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    prefs.setBool('isDark', state == ThemeMode.dark);
  }
}
