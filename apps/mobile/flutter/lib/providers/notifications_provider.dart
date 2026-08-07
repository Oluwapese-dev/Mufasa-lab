import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/notification_item.dart';

final notificationsProvider =
    NotifierProvider<NotificationsNotifier, List<NotificationItem>>(() {
      return NotificationsNotifier();
    });

class NotificationsNotifier extends Notifier<List<NotificationItem>> {
  @override
  List<NotificationItem> build() {
    return [];
  }

  void addNotification(NotificationItem item) {
    state = [item, ...state];
  }

  void clearAll() {
    state = [];
  }
}
