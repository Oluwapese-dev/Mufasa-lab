import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_inventory_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerInventoryScreen extends ConsumerWidget {
  const PartnerInventoryScreen({super.key});

  void _showRestockDialog(
    BuildContext context,
    WidgetRef ref,
    PartnerInventoryItem item,
  ) {
    final qtyController = TextEditingController();
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Request Restock'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Product: ${item.productName}'),
                const SizedBox(height: 16),
                TextField(
                  controller: qtyController,
                  keyboardType: TextInputType.number,

                  decoration: const InputDecoration(
                    labelText: 'Quantity Needed',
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
                  final qty = int.tryParse(qtyController.text) ?? 0;
                  if (qty > 0) {
                    Navigator.pop(ctx);
                    try {
                      await ref
                          .read(restockRequestProvider.notifier)
                          .requestRestock(item.productId, qty);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Restock request sent!'),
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
                style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                child: const Text('Submit Request'),
              ),
            ],
          ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final inventoryState = ref.watch(partnerInventoryProvider);
    final isRequesting = ref.watch(restockRequestProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Inventory Hub'),
      drawer: const DashboardDrawer(currentRoute: 'partner_inventory'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              if (isRequesting) const LinearProgressIndicator(),
              Expanded(
                child: inventoryState.when(
                  data: (items) {
                    if (items.isEmpty) {
                      return const Center(
                        child: Text('No inventory records found.'),
                      );
                    }
                    return RefreshIndicator(
                      onRefresh:
                          () async => ref.refresh(partnerInventoryProvider),
                      child: ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: items.length,
                        itemBuilder: (context, index) {
                          final item = items[index];
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: GlassContainer(
                              child: Padding(
                                padding: const EdgeInsets.all(16.0),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            item.productName,
                                            style: const TextStyle(
                                              fontWeight: FontWeight.bold,
                                              fontSize: 16,
                                            ),
                                          ),
                                          const SizedBox(height: 8),
                                          Row(
                                            children: [
                                              const Icon(
                                                Icons.inventory,
                                                size: 16,
                                              ),
                                              const SizedBox(width: 8),
                                              Text(
                                                'In Stock: ${item.stockQuantity}',
                                                style: TextStyle(
                                                  color:
                                                      item.stockQuantity < 10
                                                          ? Colors.redAccent
                                                          : Colors.white70,
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ),
                                    ),
                                    OutlinedButton(
                                      onPressed:
                                          () => _showRestockDialog(
                                            context,
                                            ref,
                                            item,
                                          ),
                                      style: OutlinedButton.styleFrom(
                                        side: const BorderSide(
                                          color: Colors.orangeAccent,
                                        ),
                                      ),
                                      child: const Text(
                                        'Restock',
                                        style: TextStyle(
                                          color: Colors.orangeAccent,
                                        ),
                                      ),
                                    ),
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
