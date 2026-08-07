import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_inventory_provider.dart';
import '../providers/inventory_provider.dart';
import '../models/product.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerInventoryScreen extends ConsumerStatefulWidget {
  const PartnerInventoryScreen({super.key});

  @override
  ConsumerState<PartnerInventoryScreen> createState() => _PartnerInventoryScreenState();
}

class _PartnerInventoryScreenState extends ConsumerState<PartnerInventoryScreen> {
  String _searchQuery = '';
  String _selectedHubFilter = 'ALL';

  void _showGlassRestockDialog(BuildContext context, PartnerInventoryItem? item) {
    final qtyController = TextEditingController();
    Product? selectedProduct;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (dialogCtx, setDialogState) => Dialog(
          backgroundColor: Colors.transparent,
          insetPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
          child: GlassContainer(
            padding: const EdgeInsets.all(24),
            borderRadius: BorderRadius.circular(24),
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: const Color(0xFF10B981).withOpacity(0.15),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Icon(Icons.add_shopping_cart_rounded, color: Color(0xFF10B981), size: 20),
                          ),
                          const SizedBox(width: 12),
                          const Text(
                            'Request Restock',
                            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ],
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, color: Colors.white54),
                        onPressed: () => Navigator.pop(dialogCtx),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  if (item != null) ...[
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.06),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.white12),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.inventory_2_rounded, color: Color(0xFF34D399), size: 20),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.productName,
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                                ),
                                if (item.partnerName != null)
                                  Text(
                                    'Hub: ${item.partnerName}',
                                    style: const TextStyle(fontSize: 11, color: Colors.white60),
                                  ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ] else ...[
                    Consumer(
                      builder: (context, ref, child) {
                        return ref.watch(productsProvider).when(
                          data: (products) {
                            if (products.isEmpty) {
                              return const Text('No products available.', style: TextStyle(color: Colors.redAccent));
                            }
                            selectedProduct ??= products.first;
                            return Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.06),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: Colors.white12),
                              ),
                              child: DropdownButtonHideUnderline(
                                child: DropdownButton<Product>(
                                  value: selectedProduct,
                                  isExpanded: true,
                                  dropdownColor: const Color(0xFF1E293B),
                                  style: const TextStyle(color: Colors.white),
                                  items: products.map((p) => DropdownMenuItem(
                                    value: p,
                                    child: Text(p.name, style: const TextStyle(color: Colors.white, fontSize: 13)),
                                  )).toList(),
                                  onChanged: (val) {
                                    setDialogState(() {
                                      selectedProduct = val;
                                    });
                                  },
                                ),
                              ),
                            );
                          },
                          loading: () => const Center(child: CircularProgressIndicator()),
                          error: (err, _) => Text('Error: $err', style: const TextStyle(color: Colors.redAccent)),
                        );
                      },
                    ),
                  ],
                  const SizedBox(height: 16),
                  TextField(
                    controller: qtyController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      labelText: 'Quantity Needed (Units)',
                      labelStyle: const TextStyle(color: Colors.white70),
                      hintText: 'e.g. 20',
                      hintStyle: const TextStyle(color: Colors.white30),
                      filled: true,
                      fillColor: Colors.white.withOpacity(0.06),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(color: Colors.white12),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(color: Colors.white12),
                      ),
                      focusedBorder: const OutlineInputBorder(
                        borderRadius: BorderRadius.all(Radius.circular(12)),
                        borderSide: BorderSide(color: Color(0xFF10B981)),
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      TextButton(
                        onPressed: () => Navigator.pop(dialogCtx),
                        child: const Text('Cancel', style: TextStyle(color: Colors.white60)),
                      ),
                      const SizedBox(width: 12),
                      ElevatedButton(
                        onPressed: () async {
                          final qty = int.tryParse(qtyController.text) ?? 0;
                          final pId = item?.productId ?? selectedProduct?.id;
                          if (qty > 0 && pId != null) {
                            Navigator.pop(dialogCtx);
                            try {
                              await ref.read(restockRequestProvider.notifier).requestRestock(pId, qty);
                              if (context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Restock request submitted successfully!'),
                                    backgroundColor: Color(0xFF10B981),
                                  ),
                                );
                              }
                            } catch (e) {
                              if (context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text('Error: $e'), backgroundColor: Colors.redAccent),
                                );
                              }
                            }
                          }
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF10B981),
                          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        child: const Text('Submit Request', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final inventoryState = ref.watch(partnerInventoryProvider);
    final isRequesting = ref.watch(restockRequestProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: DashboardAppBar(
        title: 'Partner Inventory',
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded),
            onPressed: () => _showGlassRestockDialog(context, null),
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
                    final hubs = <String>{'ALL'};
                    for (final i in items) {
                      if (i.partnerName != null && i.partnerName!.isNotEmpty) {
                        hubs.add(i.partnerName!);
                      }
                    }

                    final filteredItems = items.where((item) {
                      final matchesSearch = _searchQuery.isEmpty ||
                          item.productName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
                          (item.partnerName != null && item.partnerName!.toLowerCase().contains(_searchQuery.toLowerCase()));
                      
                      final matchesHub = _selectedHubFilter == 'ALL' || item.partnerName == _selectedHubFilter;

                      return matchesSearch && matchesHub;
                    }).toList();

                    return Column(
                      children: [
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                          child: Row(
                            children: [
                              Expanded(
                                child: Container(
                                  height: 44,
                                  decoration: BoxDecoration(
                                    color: Colors.white.withOpacity(0.06),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(color: Colors.white12),
                                  ),
                                  child: TextField(
                                    style: const TextStyle(color: Colors.white, fontSize: 13),
                                    decoration: const InputDecoration(
                                      hintText: 'Search products or hubs...',
                                      hintStyle: TextStyle(color: Colors.white38, fontSize: 13),
                                      prefixIcon: Icon(Icons.search, color: Colors.white54, size: 18),
                                      border: InputBorder.none,
                                      contentPadding: EdgeInsets.symmetric(vertical: 10),
                                    ),
                                    onChanged: (val) => setState(() => _searchQuery = val),
                                  ),
                                ),
                              ),
                              if (hubs.length > 2) ...[
                                const SizedBox(width: 8),
                                Container(
                                  height: 44,
                                  padding: const EdgeInsets.symmetric(horizontal: 10),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withOpacity(0.06),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(color: Colors.white12),
                                  ),
                                  child: DropdownButtonHideUnderline(
                                    child: DropdownButton<String>(
                                      value: hubs.contains(_selectedHubFilter) ? _selectedHubFilter : 'ALL',
                                      dropdownColor: const Color(0xFF1E293B),
                                      icon: const Icon(Icons.arrow_drop_down, color: Colors.white70, size: 18),
                                      items: hubs.map((h) => DropdownMenuItem(
                                        value: h,
                                        child: Text(
                                          h == 'ALL' ? 'All Hubs' : h,
                                          style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
                                        ),
                                      )).toList(),
                                      onChanged: (val) {
                                        if (val != null) setState(() => _selectedHubFilter = val);
                                      },
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        Expanded(
                          child: filteredItems.isEmpty
                              ? Center(
                                  child: Padding(
                                    padding: const EdgeInsets.all(32),
                                    child: Column(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        const Icon(Icons.inventory_2_outlined, size: 64, color: Colors.white38),
                                        const SizedBox(height: 16),
                                        Text(
                                          items.isEmpty ? 'No partner inventory recorded' : 'No items match your search',
                                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                                          textAlign: TextAlign.center,
                                        ),
                                        const SizedBox(height: 8),
                                        const Text(
                                          'Use the + button to request stock allocation or restock from main warehouse.',
                                          style: TextStyle(color: Colors.white54, fontSize: 12),
                                          textAlign: TextAlign.center,
                                        ),
                                        const SizedBox(height: 20),
                                        ElevatedButton.icon(
                                          onPressed: () => _showGlassRestockDialog(context, null),
                                          icon: const Icon(Icons.add, size: 18),
                                          label: const Text('Request Restock'),
                                          style: ElevatedButton.styleFrom(
                                            backgroundColor: const Color(0xFF10B981),
                                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                )
                              : RefreshIndicator(
                                  onRefresh: () async => ref.refresh(partnerInventoryProvider),
                                  child: ListView.builder(
                                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                                    itemCount: filteredItems.length,
                                    itemBuilder: (context, index) {
                                      final item = filteredItems[index];
                                      final isLowStock = item.stockQuantity < 10;
                                      final isMediumStock = item.stockQuantity >= 10 && item.stockQuantity <= 25;
                                      final statusColor = isLowStock
                                          ? const Color(0xFFEF4444)
                                          : isMediumStock
                                              ? const Color(0xFFF59E0B)
                                              : const Color(0xFF10B981);

                                      return Padding(
                                        padding: const EdgeInsets.only(bottom: 10),
                                        child: GlassContainer(
                                          borderRadius: BorderRadius.circular(16),
                                          padding: const EdgeInsets.all(16.0),
                                          child: Row(
                                            children: [
                                              Container(
                                                padding: const EdgeInsets.all(10),
                                                decoration: BoxDecoration(
                                                  color: statusColor.withOpacity(0.15),
                                                  borderRadius: BorderRadius.circular(12),
                                                ),
                                                child: Icon(Icons.inventory_2_rounded, color: statusColor, size: 22),
                                              ),
                                              const SizedBox(width: 14),
                                              Expanded(
                                                child: Column(
                                                  crossAxisAlignment: CrossAxisAlignment.start,
                                                  children: [
                                                    Text(
                                                      item.productName,
                                                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Colors.white),
                                                    ),
                                                    const SizedBox(height: 4),
                                                    Row(
                                                      children: [
                                                        if (item.partnerName != null) ...[
                                                          Container(
                                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                                            decoration: BoxDecoration(
                                                              color: const Color(0xFF3B82F6).withOpacity(0.2),
                                                              borderRadius: BorderRadius.circular(6),
                                                              border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.4)),
                                                            ),
                                                            child: Text(
                                                              item.partnerName!,
                                                              style: const TextStyle(color: Color(0xFF93C5FD), fontSize: 10, fontWeight: FontWeight.bold),
                                                            ),
                                                          ),
                                                          const SizedBox(width: 8),
                                                        ],
                                                        Text(
                                                          'Stock: ${item.stockQuantity}',
                                                          style: TextStyle(
                                                            color: statusColor,
                                                            fontWeight: FontWeight.bold,
                                                            fontSize: 12,
                                                          ),
                                                        ),
                                                        if (isLowStock) ...[
                                                          const SizedBox(width: 6),
                                                          const Text(
                                                            '• Low',
                                                            style: TextStyle(color: Color(0xFFEF4444), fontSize: 11, fontWeight: FontWeight.w600),
                                                          ),
                                                        ],
                                                      ],
                                                    ),
                                                  ],
                                                ),
                                              ),
                                              OutlinedButton.icon(
                                                onPressed: () => _showGlassRestockDialog(context, item),
                                                icon: const Icon(Icons.add, size: 14, color: Color(0xFF34D399)),
                                                label: const Text('Restock', style: TextStyle(color: Color(0xFF34D399), fontSize: 12)),
                                                style: OutlinedButton.styleFrom(
                                                  side: const BorderSide(color: Color(0xFF34D399)),
                                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      );
                                    },
                                  ),
                                ),
                        ),
                      ],
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (e, s) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.redAccent))),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
