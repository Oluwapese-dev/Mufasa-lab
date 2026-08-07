import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

final notificationServiceProvider = Provider<NotificationService>((ref) {
  return NotificationService();
});

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;

  final FlutterLocalNotificationsPlugin flutterLocalNotificationsPlugin =
      FlutterLocalNotificationsPlugin();
  bool _isInitialized = false;
  RealtimeChannel? _ordersSubscription;
  void Function(String id, String title, String body, String orderId)?
  onNotificationReceived;

  NotificationService._internal();

  Future<void> initialize() async {
    if (_isInitialized) return;

    const AndroidInitializationSettings initializationSettingsAndroid =
        AndroidInitializationSettings('@mipmap/ic_launcher');

    const DarwinInitializationSettings initializationSettingsIOS =
        DarwinInitializationSettings(
          requestAlertPermission: true,
          requestBadgePermission: true,
          requestSoundPermission: true,
        );

    const InitializationSettings initializationSettings =
        InitializationSettings(
          android: initializationSettingsAndroid,
          iOS: initializationSettingsIOS,
        );

    await flutterLocalNotificationsPlugin.initialize(initializationSettings);

    // Request permissions for Android 13+ (if applicable)
    flutterLocalNotificationsPlugin
        .resolvePlatformSpecificImplementation<
          AndroidFlutterLocalNotificationsPlugin
        >()
        ?.requestNotificationsPermission();

    _isInitialized = true;
  }

  Future<void> showNotification({
    required String title,
    required String body,
    int id = 0,
  }) async {
    const AndroidNotificationDetails androidPlatformChannelSpecifics =
        AndroidNotificationDetails(
          'orders_channel',
          'New Orders',
          channelDescription: 'Notifications for incoming orders',
          importance: Importance.max,
          priority: Priority.high,
          showWhen: true,
        );
    const NotificationDetails platformChannelSpecifics = NotificationDetails(
      android: androidPlatformChannelSpecifics,
    );

    await flutterLocalNotificationsPlugin.show(
      id,
      title,
      body,
      platformChannelSpecifics,
    );
  }

  void startListeningForOrders(String currentUserId) {
    if (_ordersSubscription != null) return;

    _ordersSubscription =
        Supabase.instance.client
            .channel('public:orders')
            .onPostgresChanges(
              event: PostgresChangeEvent.insert,
              schema: 'public',
              table: 'orders',
              // Optionally, we could filter by call_center_agent_id here if supported by RLS
              callback: (payload) {
                final newOrder = payload.newRecord;
                // Ensure the order is assigned to the current user before notifying
                // (Adjust the field name based on your schema, e.g., 'call_center_agent_id')
                if (newOrder['call_center_agent_id'] == currentUserId) {
                  final String customerName =
                      newOrder['shipping_address'] ?? 'Customer';
                  final String title = 'New Order Received! \u{1F514}';
                  final String body =
                      'You have a new order to process for $customerName.';

                  showNotification(
                    title: title,
                    body: body,
                    id: newOrder['id'].hashCode,
                  );

                  if (onNotificationReceived != null) {
                    onNotificationReceived!(
                      newOrder['id'].hashCode.toString(),
                      title,
                      body,
                      newOrder['id'].toString(),
                    );
                  }
                }
              },
            )
            .subscribe();
  }

  void stopListeningForOrders() {
    _ordersSubscription?.unsubscribe();
    _ordersSubscription = null;
  }
}
