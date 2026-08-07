import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_inventory_provider.dart';
import '../providers/inventory_provider.dart';
import '../models/product.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerInventoryScreen extends ConsumerWidget {
  const PartnerInventoryScreen({super.key});

  void _showRestockDialog(BuildContext context, WidgetRef ref, PartnerInventoryItem? item) {
    final qtyController = TextEditingController();
    Product? selectedProduct;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setState) => AlertDialog(
          backgroundColor: Theme.of(context).cardColor,
          title: const Text('Request Restock', style: TextStyle()),
          content: Consumer(
            builder: (context, ref, child) {
              return Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (item != null)
                    Text('Product: ${item.productName}', style: const TextStyle())
                  else
                    ref.watch(productsProvider).when(
                      data: (products) {
                        if (products.isEmpty) {
                          return const Text('No products available.', style: TextStyle(color: Colors.red));
                        }
                        selectedProduct ??= products.first;
                        return DropdownButtonFormField<Product>(
                          value: selectedProduct,
                          dropdownColor: Theme.of(ctx).cardColor,
                          style: const TextStyle(color: Colors.white),
                          decoration: const InputDecoration(
                            labelText: 'Select Product',
                            labelStyle: TextStyle(color: Colors.white70),
                            enabledBorder: UnderlineInputBorder(borderSide: BorderSide(color: Colors.white24)),
                          ),
                          items: products.map((p) => DropdownMenuItem(
                            value: p,
                            child: Text(p.name, style: const TextStyle(color: Colors.white)),
                          )).toList(),
                          onChanged: (val) {
                            setState(() {
                              selectedProduct = val;
                            });
                          },
                        );
                      },
                      loading: () => const Center(child: CircularProgressIndicator()),
                      error: (err, _) => Text('Error loading products: $err', style: const TextStyle(color: Colors.red)),
                    ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: qtyController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(),
                    decoration: const InputDecoration(
                      labelText: 'Quantity Needed',
                      labelStyle: TextStyle(),
                      enabledBorder: UnderlineInputBorder(borderSide: BorderSide(color: Colors.white24)),
                    ),
                  ),
                ],
              );
            }
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            ElevatedButton(
              onPressed: () async {
                final qty = int.tryParse(qtyController.text) ?? 0;
                final pId = item?.productId ?? selectedProduct?.id;
                if (qty > 0 && pId != null) {
                  Navigator.pop(ctx);
                  try {
                    await ref.read(restockRequestProvider.notifier).requestRestock(pId, qty);
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Restock request sent!')));
                    }
                  } catch (e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
                    }
                  }
                }
              },
              style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
              child: const Text('Submit Request', style: TextStyle()),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final inventoryState = ref.watch(partnerInventoryProvider);
    final isRequesting = ref.watch(restockRequestProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: DashboardAppBar(
        title: 'Inventory Hub',
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded),
            onPressed: () => _showRestockDialog(context, ref, null),
            tooltip: 'Request Restock',
          ),
        ],
      ),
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
                      return Center(
                        child: Padding(
                          padding: const EdgeInsets.all(32),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.inventory_2_outlined, size: 64, color: Colors.white38),
                              const SizedBox(height: 16),
                              const Text(
                                'No inventory assigned yet',
                                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: 8),
                              const Text(
                                'You have no products allocated to your hub.\nUse the + button to request a restock from admin.',
                                style: TextStyle(color: Colors.white54),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: 24),
                              ElevatedButton.icon(
                                onPressed: () => _showRestockDialog(context, ref, null),
                                icon: const Icon(Icons.add),
                                label: const Text('Request Restock'),
                                style: ElevatedButton.styleFrom(backgroundColor: Colors.blueAccent),
                              ),
                            ],
                          ),
                        ),
                      );
                    }
                    return RefreshIndicator(
                      onRefresh: () async => ref.refresh(partnerInventoryProvider),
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
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(item.productName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                                          const SizedBox(height: 8),
                                          Row(
                                            children: [
                                              const Icon(Icons.inventory, color: Colors.white54, size: 16),
                                              const SizedBox(width: 8),
                                              Text('In Stock: ${item.stockQuantity}', style: TextStyle(color: item.stockQuantity < 10 ? Colors.redAccent : Colors.white70, fontWeight: FontWeight.bold)),
                                            ],
                                          ),
                                        ],
                                      ),
                                    ),
                                    OutlinedButton(
                                      onPressed: () => _showRestockDialog(context, ref, item),
                                      style: OutlinedButton.styleFrom(side: const BorderSide(color: Colors.orangeAccent)),
                                      child: const Text('Restock', style: TextStyle(color: Colors.orangeAccent)),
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
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (e, s) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
