import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'providers/theme_provider.dart';
import 'config/supabase_config.dart';
import 'services/notification_service.dart';
import 'app.dart';
import 'providers/notifications_provider.dart';
import 'models/notification_item.dart';
import 'services/sync_service.dart';

late final ProviderContainer container;
late final SharedPreferences sharedPrefs;

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Diagnostic hooks to forward errors to log
  FlutterError.onError = (details) {
    FlutterError.presentError(details);
    debugPrint('FLUTTER ERROR: ${details.exception}\nStack: ${details.stack}');
  };
  
  WidgetsBinding.instance.platformDispatcher.onError = (error, stack) {
    debugPrint('UNHANDLED ASYNC ERROR: $error\nStack: $stack');
    return true;
  };

  sharedPrefs = await SharedPreferences.getInstance();
  container = ProviderContainer(
    overrides: [sharedPrefsProvider.overrideWithValue(sharedPrefs)],
  );

  // Initialize Supabase
  await Supabase.initialize(
    url: SupabaseConfig.url,
    anonKey: SupabaseConfig.anonKey,
  );
  print('Supabase initialized successfully');

  // Initialize Local Notifications
  await NotificationService().initialize();
  print('Local Notifications initialized successfully');

  // Initialize Offline Sync Service
  SyncService().initialize();
  print('Sync Service initialized successfully');

  NotificationService().onNotificationReceived = (id, title, body, orderId) {
    container
        .read(notificationsProvider.notifier)
        .addNotification(
          NotificationItem(
            id: id,
            title: title,
            body: body,
            orderId: orderId,
            timestamp: DateTime.now(),
          ),
        );
  };

  // Listen to auth state to toggle notifications
  Supabase.instance.client.auth.onAuthStateChange.listen((data) {
    final session = data.session;
    if (session != null) {
      NotificationService().startListeningForOrders(session.user.id);
    } else {
      NotificationService().stopListeningForOrders();
    }
  });

  print('Calling runApp now...');
  runApp(UncontrolledProviderScope(container: container, child: MufasaApp()));
}
