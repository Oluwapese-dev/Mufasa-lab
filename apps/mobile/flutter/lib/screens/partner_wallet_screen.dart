import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_wallet_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerWalletScreen extends ConsumerWidget {
  const PartnerWalletScreen({super.key});

  void _showRemitDialog(
    BuildContext context,
    WidgetRef ref,
    double netPayable,
  ) {
    final amountController = TextEditingController(
      text: netPayable.toStringAsFixed(0),
    );
    final refController = TextEditingController();

    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Log Remittance'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Enter the amount you have transferred to the company bank account.',
                  style: TextStyle(fontSize: 13),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: amountController,
                  keyboardType: TextInputType.number,

                  decoration: const InputDecoration(
                    labelText: 'Amount (₦)',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: refController,

                  decoration: const InputDecoration(
                    labelText: 'Reference ID / Receipt No',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
              ElevatedButton(
                onPressed: () async {
                  final amount = double.tryParse(amountController.text) ?? 0;
                  final reference = refController.text;
                  if (amount > 0 && reference.isNotEmpty) {
                    Navigator.pop(ctx);
                    try {
                      await ref
                          .read(remittanceActionProvider.notifier)
                          .submitRemittance(amount, reference);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Remittance logged successfully!'),
                          ),
                        );
                      }
                    } catch (e) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(
                          context,
                        ).showSnackBar(SnackBar(content: Text('Error: $e')));
                      }
                    }
                  }
                },
                style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
                child: const Text('Submit'),
              ),
            ],
          ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final summaryState = ref.watch(partnerWalletSummaryProvider);
    final historyState = ref.watch(partnerRemittancesProvider);
    final isWorking = ref.watch(remittanceActionProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Wallet & Remittance'),
      drawer: const DashboardDrawer(currentRoute: 'partner_wallet'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              if (isWorking) const LinearProgressIndicator(),
              Expanded(
                child: RefreshIndicator(
                  onRefresh: () async {
                    ref.refresh(partnerWalletSummaryProvider);
                    ref.refresh(partnerRemittancesProvider);
                  },
                  child: SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        summaryState.when(
                          data:
                              (summary) => GlassContainer(
                                child: Padding(
                                  padding: const EdgeInsets.all(20.0),
                                  child: Column(
                                    children: [
                                      const Text(
                                        'Net Balance Payable',
                                        style: TextStyle(fontSize: 16),
                                      ),
                                      const SizedBox(height: 8),
                                      Text(
                                        '₦${summary.netPayable.toStringAsFixed(0)}',
                                        style: const TextStyle(
                                          fontSize: 36,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                      const SizedBox(height: 24),
                                      Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.spaceBetween,
                                        children: [
                                          _MiniStat(
                                            label: 'Total Collected',
                                            value:
                                                '₦${summary.totalCollected.toStringAsFixed(0)}',
                                            color: Colors.blue,
                                          ),
                                          _MiniStat(
                                            label: 'Total Earnings',
                                            value:
                                                '₦${summary.totalEarnings.toStringAsFixed(0)}',
                                            color: Colors.green,
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 16),
                                      SizedBox(
                                        width: double.infinity,
                                        child: ElevatedButton.icon(
                                          onPressed:
                                              summary.netPayable > 0
                                                  ? () => _showRemitDialog(
                                                    context,
                                                    ref,
                                                    summary.netPayable,
                                                  )
                                                  : null,
                                          icon: const Icon(Icons.payment),
                                          label: const Text('Log Remittance'),
                                          style: ElevatedButton.styleFrom(
                                            backgroundColor: Colors.green,
                                            padding: const EdgeInsets.symmetric(
                                              vertical: 12,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                          loading:
                              () => const Center(
                                child: CircularProgressIndicator(),
                              ),
                          error:
                              (e, s) => Text(
                                'Error: $e',
                                style: const TextStyle(color: Colors.red),
                              ),
                        ),
                        const SizedBox(height: 32),
                        const Text(
                          'Recent Remittances',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 16),
                        historyState.when(
                          data: (history) {
                            if (history.isEmpty) {
                              return const Center(
                                child: Text('No remittances logged yet.'),
                              );
                            }
                            return ListView.builder(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              itemCount: history.length,
                              itemBuilder: (context, index) {
                                final rem = history[index];
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 8.0),
                                  child: GlassContainer(
                                    child: ListTile(
                                      leading: const Icon(Icons.receipt),
                                      title: Text(
                                        '₦${rem.totalAmount.toStringAsFixed(0)}',
                                        style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                      subtitle: Text(
                                        'Ref: ${rem.batchReference ?? 'N/A'}',
                                      ),
                                      trailing: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 8,
                                          vertical: 4,
                                        ),
                                        decoration: BoxDecoration(
                                          color:
                                              rem.status == 'APPROVED'
                                                  ? Colors.green.withOpacity(
                                                    0.2,
                                                  )
                                                  : Colors.orange.withOpacity(
                                                    0.2,
                                                  ),
                                          borderRadius: BorderRadius.circular(
                                            8,
                                          ),
                                          border: Border.all(
                                            color:
                                                rem.status == 'APPROVED'
                                                    ? Colors.green
                                                    : Colors.orange,
                                          ),
                                        ),
                                        child: Text(
                                          rem.status ?? 'PENDING',
                                          style: TextStyle(
                                            color:
                                                rem.status == 'APPROVED'
                                                    ? Colors.green
                                                    : Colors.orange,
                                            fontSize: 10,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                );
                              },
                            );
                          },
                          loading:
                              () => const Center(
                                child: CircularProgressIndicator(),
                              ),
                          error:
                              (e, s) => Text(
                                'Error: $e',
                                style: const TextStyle(color: Colors.red),
                              ),
                        ),
                      ],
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

class _MiniStat extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _MiniStat({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 12)),
        const SizedBox(height: 4),
        Text(
          value,
          style: TextStyle(
            color: color,
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }
}
