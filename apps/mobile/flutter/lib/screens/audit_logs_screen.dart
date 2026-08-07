import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../providers/audit_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/app_background.dart';

class AuditLogsScreen extends ConsumerWidget {
  const AuditLogsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auditLogsState = ref.watch(auditLogsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Audit Logs'),
      drawer: const DashboardDrawer(currentRoute: 'audit_logs'),
      body: AppBackground(
        child: SafeArea(
          child: auditLogsState.when(
            data: (logs) {
              if (logs.isEmpty) {
                return const Center(child: Text('No audit logs found.'));
              }

              return RefreshIndicator(
                onRefresh: () async {
                  ref.invalidate(auditLogsProvider);
                },
                child: ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: logs.length,
                  itemBuilder: (context, index) {
                    final log = logs[index];

                    Color actionColor;
                    switch (log.actionType) {
                      case 'CREATE':
                        actionColor = Colors.green;
                        break;
                      case 'UPDATE':
                      case 'EDIT':
                        actionColor = Colors.blue;
                        break;
                      case 'DELETE':
                      case 'ARCHIVE':
                        actionColor = Colors.red;
                        break;
                      case 'TRANSFER':
                        actionColor = Colors.purple;
                        break;
                      default:
                        actionColor = Colors.grey;
                    }

                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12.0),
                      child: GlassContainer(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 4,
                                  ),
                                  decoration: BoxDecoration(
                                    color: actionColor.withOpacity(0.2),
                                    borderRadius: BorderRadius.circular(4),
                                    border: Border.all(
                                      color: actionColor.withOpacity(0.5),
                                    ),
                                  ),
                                  child: Text(
                                    log.actionType,
                                    style: TextStyle(
                                      color: actionColor,
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                                Text(
                                  DateFormat(
                                    'MMM d, yyyy HH:mm',
                                  ).format(log.createdAt),
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Text(
                              log.description,
                              style: const TextStyle(fontSize: 14),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                const Icon(
                                  Icons.person,
                                  size: 14,
                                  color: Colors.blueAccent,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  log.userEmail,
                                  style: const TextStyle(fontSize: 12),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  '(${log.role.replaceAll('_', ' ')})',
                                  style: const TextStyle(fontSize: 10),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              );
            },
            loading: () => const Center(child: CircularProgressIndicator()),
            error:
                (err, stack) => Center(
                  child: Text(
                    'Error: $err',
                    style: const TextStyle(color: Colors.red),
                  ),
                ),
          ),
        ),
      ),
    );
  }
}
