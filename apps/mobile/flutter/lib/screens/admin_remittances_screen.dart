import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../providers/admin_remittances_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class AdminRemittancesScreen extends ConsumerWidget {
  const AdminRemittancesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final remittancesState = ref.watch(adminRemittancesProvider);
    final isWorking = ref.watch(adminRemittanceActionProvider);
    final numberFormat = NumberFormat.currency(symbol: '₦', decimalDigits: 2);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Partner Remittances'),
      drawer: const DashboardDrawer(currentRoute: 'admin_remittances'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              if (isWorking) const LinearProgressIndicator(),
              Expanded(
                child: remittancesState.when(
                  data: (batches) {
                    if (batches.isEmpty) {
                      return const Center(
                        child: Text('No remittance batches found.'),
                      );
                    }
                    return RefreshIndicator(
                      onRefresh:
                          () async => ref.refresh(adminRemittancesProvider),
                      child: ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: batches.length,
                        itemBuilder: (context, index) {
                          final batch = batches[index];

                          Color statusColor;
                          switch (batch.status) {
                            case 'APPROVED':
                              statusColor = Colors.green;
                              break;
                            case 'REJECTED':
                              statusColor = Colors.red;
                              break;
                            case 'PENDING':
                            default:
                              statusColor = Colors.orange;
                          }

                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: GlassContainer(
                              child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          batch.partnerName,
                                          style: const TextStyle(
                                            fontWeight: FontWeight.bold,
                                            fontSize: 16,
                                          ),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 8,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: statusColor.withOpacity(0.2),
                                            borderRadius: BorderRadius.circular(
                                              8,
                                            ),
                                            border: Border.all(
                                              color: statusColor,
                                            ),
                                          ),
                                          child: Text(
                                            batch.status,
                                            style: TextStyle(
                                              color: statusColor,
                                              fontSize: 10,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Text('Batch Ref: ${batch.batchReference}'),
                                    const SizedBox(height: 4),
                                    Text(
                                      'Amount: ${numberFormat.format(batch.totalAmount)}',
                                      style: const TextStyle(
                                        color: Colors.greenAccent,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      'Generated on: ${DateFormat.yMMMd().add_jm().format(batch.createdAt)}',
                                      style: const TextStyle(fontSize: 12),
                                    ),

                                    if (batch.status == 'PENDING') ...[
                                      const SizedBox(height: 16),
                                      Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.end,
                                        children: [
                                          TextButton(
                                            onPressed: () async {
                                              try {
                                                await ref
                                                    .read(
                                                      adminRemittanceActionProvider
                                                          .notifier,
                                                    )
                                                    .updateBatchStatus(
                                                      batch.id,
                                                      'REJECTED',
                                                    );
                                                if (context.mounted) {
                                                  ScaffoldMessenger.of(
                                                    context,
                                                  ).showSnackBar(
                                                    const SnackBar(
                                                      content: Text(
                                                        'Batch Rejected',
                                                      ),
                                                      backgroundColor:
                                                          Colors.red,
                                                    ),
                                                  );
                                                }
                                              } catch (e) {
                                                if (context.mounted) {
                                                  ScaffoldMessenger.of(
                                                    context,
                                                  ).showSnackBar(
                                                    SnackBar(
                                                      content: Text(
                                                        'Error: $e',
                                                      ),
                                                    ),
                                                  );
                                                }
                                              }
                                            },
                                            child: const Text(
                                              'Reject',
                                              style: TextStyle(
                                                color: Colors.redAccent,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(width: 8),
                                          ElevatedButton(
                                            onPressed: () async {
                                              try {
                                                await ref
                                                    .read(
                                                      adminRemittanceActionProvider
                                                          .notifier,
                                                    )
                                                    .updateBatchStatus(
                                                      batch.id,
                                                      'APPROVED',
                                                    );
                                                if (context.mounted) {
                                                  ScaffoldMessenger.of(
                                                    context,
                                                  ).showSnackBar(
                                                    const SnackBar(
                                                      content: Text(
                                                        'Batch Approved! Orders marked as remitted.',
                                                      ),
                                                      backgroundColor:
                                                          Colors.green,
                                                    ),
                                                  );
                                                }
                                              } catch (e) {
                                                if (context.mounted) {
                                                  ScaffoldMessenger.of(
                                                    context,
                                                  ).showSnackBar(
                                                    SnackBar(
                                                      content: Text(
                                                        'Error: $e',
                                                      ),
                                                    ),
                                                  );
                                                }
                                              }
                                            },
                                            style: ElevatedButton.styleFrom(
                                              backgroundColor: Colors.green,
                                            ),
                                            child: const Text(
                                              'Approve Payment',
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    );
                  },
                  loading:
                      () => const Center(child: CircularProgressIndicator()),
                  error:
                      (e, s) => Center(
                        child: Text(
                          'Error: $e',
                          style: const TextStyle(color: Colors.red),
                        ),
                      ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
