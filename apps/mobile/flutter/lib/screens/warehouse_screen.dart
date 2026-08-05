import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/inventory_provider.dart';
import '../models/product.dart';
import '../models/logistics_partner.dart';
import '../models/partner_inventory.dart';
import '../widgets/stock_transfer_modal.dart';
import '../widgets/stock_adjustment_modal.dart';

class WarehouseScreen extends ConsumerStatefulWidget {
  const WarehouseScreen({super.key});

  @override
  ConsumerState<WarehouseScreen> createState() => _WarehouseScreenState();
}

class _WarehouseScreenState extends ConsumerState<WarehouseScreen> {
  String? _selectedPartnerId;

  @override
  Widget build(BuildContext context) {
    final productsAsync = ref.watch(productsProvider);
    final partnersAsync = ref.watch(logisticsPartnersProvider);
    final partnerInvAsync = ref.watch(partnerInventoriesProvider);

    return Scaffold(
      backgroundColor: const Color(0xFFF0F4F8), // Soft premium background
      body: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Filter Sidebar
          Container(
            width: 250,
            decoration: BoxDecoration(
              color: Colors.white,
              border: Border(right: BorderSide(color: Colors.grey.withOpacity(0.2))),
            ),
            child: partnersAsync.when(
              data: (partners) => ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  const Text('Location', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                  const SizedBox(height: 16),
                  _FilterTile(
                    title: 'Internal Warehouse (Hub)',
                    isSelected: _selectedPartnerId == null,
                    onTap: () => setState(() => _selectedPartnerId = null),
                  ),
                  const Divider(),
                  const Text('Logistic Partners', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.grey)),
                  const SizedBox(height: 8),
                  ...partners.map((p) => _FilterTile(
                    title: p.companyName,
                    isSelected: _selectedPartnerId == p.id,
                    onTap: () => setState(() => _selectedPartnerId = p.id),
                  )),
                ],
              ),
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, st) => Center(child: Text('Error: $e')),
            ),
          ),
          
          // Main Content
          Expanded(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: productsAsync.when(
                data: (products) {
                  return partnerInvAsync.when(
                    data: (partnerInventories) {
                      // Filter items based on selected location
                      List<dynamic> displayItems = [];
                      if (_selectedPartnerId == null) {
                        displayItems = products;
                      } else {
                        // Display partner inventory
                        displayItems = partnerInventories
                            .where((pi) => pi.logisticsPartnerId == _selectedPartnerId)
                            .toList();
                      }

                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                _selectedPartnerId == null 
                                    ? 'Hub Inventory' 
                                    : 'Partner Inventory',
                                style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                              ),
                              if (_selectedPartnerId == null)
                                ElevatedButton.icon(
                                  icon: const Icon(Icons.add),
                                  label: const Text('Add Product'),
                                  style: ElevatedButton.styleFrom(
                                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                  ),
                                  onPressed: () {
                                    // TODO: Implement Add Product
                                  },
                                ),
                            ],
                          ),
                          const SizedBox(height: 24),
                          Expanded(
                            child: GridView.builder(
                              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                                crossAxisCount: 3,
                                childAspectRatio: 1.5,
                                crossAxisSpacing: 16,
                                mainAxisSpacing: 16,
                              ),
                              itemCount: displayItems.length,
                              itemBuilder: (context, index) {
                                final item = displayItems[index];
                                if (item is Product) {
                                  return _HubItemCard(product: item);
                                } else if (item is PartnerInventory) {
                                  final product = products.firstWhere(
                                      (p) => p.id == item.productId,
                                      orElse: () => Product(id: '', name: 'Unknown'));
                                  return _PartnerItemCard(inventory: item, product: product);
                                }
                                return const SizedBox();
                              },
                            ),
                          ),
                        ],
                      );
                    },
                    loading: () => const Center(child: CircularProgressIndicator()),
                    error: (e, st) => Center(child: Text('Error: $e')),
                  );
                },
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, st) => Center(child: Text('Error: $e')),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _FilterTile extends StatelessWidget {
  final String title;
  final bool isSelected;
  final VoidCallback onTap;

  const _FilterTile({required this.title, required this.isSelected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
        decoration: BoxDecoration(
          color: isSelected ? Colors.blue.withOpacity(0.1) : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Text(
          title,
          style: TextStyle(
            color: isSelected ? Colors.blue[800] : Colors.black87,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ),
    );
  }
}

class _HubItemCard extends StatelessWidget {
  final Product product;

  const _HubItemCard({required this.product});

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(product.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text('SKU: ${product.sku ?? "N/A"}', style: TextStyle(color: Colors.grey[600])),
            const Spacer(),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('In Hub', style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text(
                      '${product.stockQuantity}', 
                      style: TextStyle(
                        fontSize: 24, 
                        fontWeight: FontWeight.bold,
                        color: product.stockQuantity < 10 ? Colors.red : Colors.green,
                      ),
                    ),
                  ],
                ),
                ElevatedButton(
                  onPressed: () {
                    showDialog(
                      context: context,
                      builder: (context) => StockTransferModal(product: product),
                    );
                  },
                  child: const Text('Transfer'),
                )
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _PartnerItemCard extends StatelessWidget {
  final PartnerInventory inventory;
  final Product product;

  const _PartnerItemCard({required this.inventory, required this.product});

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(product.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text('SKU: ${product.sku ?? "N/A"}', style: TextStyle(color: Colors.grey[600])),
            const Spacer(),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('At Partner', style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text(
                      '${inventory.stockQuantity}', 
                      style: TextStyle(
                        fontSize: 24, 
                        fontWeight: FontWeight.bold,
                        color: inventory.stockQuantity < 10 ? Colors.orange : Colors.green,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}