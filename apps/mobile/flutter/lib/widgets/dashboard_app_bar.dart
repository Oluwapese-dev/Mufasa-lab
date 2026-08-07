import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/theme_provider.dart';
import '../providers/notifications_provider.dart';
import 'package:intl/intl.dart';
import 'glass_container.dart';

class DashboardAppBar extends ConsumerWidget implements PreferredSizeWidget {
  final String title;
  final List<Widget>? actions;
  
  const DashboardAppBar({super.key, required this.title, this.actions});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final notifications = ref.watch(notificationsProvider);
    
    // Use Scaffold.of() via Builder so we are correctly inside the Scaffold's context
    return AppBar(
      iconTheme: const IconThemeData(),
      leading: Builder(
        builder: (innerCtx) {
          final scaffold = Scaffold.maybeOf(innerCtx);
          final hasDrawer = scaffold?.hasDrawer ?? false;
          final canPop = Navigator.canPop(innerCtx);

          return IconButton(
            icon: Icon(hasDrawer ? Icons.menu_rounded : (canPop ? Icons.arrow_back_rounded : Icons.menu_rounded)),
            tooltip: hasDrawer ? 'Open menu' : 'Back',
            onPressed: () {
              if (scaffold != null && scaffold.hasDrawer) {
                scaffold.openDrawer();
              } else if (canPop) {
                Navigator.pop(innerCtx);
              }
            },
          );
        },
      ),
      title: Text(
        title,
        style: const TextStyle(fontWeight: FontWeight.bold),
      ),
      backgroundColor: Colors.transparent,
      elevation: 0,
      bottom: PreferredSize(
        preferredSize: const Size.fromHeight(1.0),
        child: Container(
          height: 1.0,
          color: Colors.white12,
        ),
      ),
      actions: [
        if (actions != null) ...actions!,
        IconButton(
          icon: Badge(
            isLabelVisible: notifications.isNotEmpty,
            label: Text(notifications.length.toString()),
            child: const Icon(Icons.notifications_rounded),
          ),
          onPressed: () => _showNotifications(context, ref, isDark),
        ),
        const SizedBox(width: 8),
      ],
    );
  }

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight + 1.0);

  void _showNotifications(BuildContext context, WidgetRef ref, bool isDark) {
    showDialog(
      context: context,
      builder: (context) {
        return Dialog(
          backgroundColor: Colors.transparent,
          insetPadding: const EdgeInsets.all(20),
          child: Consumer(
            builder: (context, ref, _) {
              final notifs = ref.watch(notificationsProvider);
              return GlassContainer(
                padding: const EdgeInsets.all(20),
                borderRadius: BorderRadius.circular(20),
                child: SizedBox(
                  width: 400,
                  height: 500,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Notifications', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                          TextButton(
                            onPressed: () {
                              ref.read(notificationsProvider.notifier).clearAll();
                            },
                            child: const Text('Clear All', style: TextStyle(color: Colors.redAccent)),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Expanded(
                        child: notifs.isEmpty
                            ? const Center(child: Text('No new notifications'))
                            : ListView.builder(
                                itemCount: notifs.length,
                                itemBuilder: (context, index) {
                                  final n = notifs[index];
                                  return ListTile(
                                    contentPadding: EdgeInsets.zero,
                                    leading: const Icon(Icons.notifications_active, color: Color(0xFF10B981)),
                                    title: Text(n.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                                    subtitle: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(n.body),
                                        Text(DateFormat('MMM d, hh:mm a').format(n.timestamp), style: const TextStyle(fontSize: 10)),
                                      ],
                                    ),
                                    onTap: () {
                                      Navigator.pop(context);
                                      Navigator.pushReplacementNamed(context, '/orders');
                                    },
                                  );
                                },
                              ),
                      ),
                      Align(
                        alignment: Alignment.centerRight,
                        child: TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Close'),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }
          ),
        );
      },
    );
  }
}
