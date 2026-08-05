import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../models/inventory_item.dart';
import '../models/partner.dart';
import '../providers/inventory_provider.dart';
import '../providers/theme_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
import '../widgets/stock_adjustment_modal.dart';
import '../widgets/stock_transfer_modal.dart';

class WarehouseScreen extends ConsumerStatefulWidget {
  const WarehouseScreen({super.key});

  @override
  ConsumerState<WarehouseScreen> createState() => _WarehouseScreenState();
}

class _WarehouseScreenState extends ConsumerState<WarehouseScreen> {
  final _searchController = TextEditingController();
  String _searchQuery = '';
  String? _selectedPartnerId;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final textColor = isDark ? Colors.white : Colors.black;
    final inventoryAsync = ref.watch(inventoryProvider);
    final partnersAsync = ref.watch(partnersProvider);

    return Scaffold(
      appBar: const DashboardAppBar(title: '🏭 Warehouse'),
      drawer: const DashboardDrawer(currentRoute: 'warehouse'),
      extendBodyBehindAppBar: true,
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              // Header & Search
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                child: Row(
                  children: [
                    Expanded(
                      child: GlassContainer(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        borderRadius: BorderRadius.circular(15),
                        child: TextField(
                          controller: _searchController,
                          style: TextStyle(color: textColor),
                          decoration: InputDecoration(
                            hintText: 'Search stock...',
                            hintStyle: TextStyle(color: textColor.withValues(alpha: 0.5)),
                            border: InputBorder.none,
                            icon: Icon(Icons.search, color: textColor.withValues(alpha: 0.5)),
                          ),
                          onChanged: (val) => setState(() => _searchQuery = val.toLowerCase()),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF10B981),
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
                      ),
                      onPressed: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Please add items via Supabase dashboard for now.')),
                        );
                      },
                      icon: const Icon(Icons.add, color: Colors.white),
                      label: const Text('Add Item', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              ),

              // Partner Filter Dropdown
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8),
                child: GlassContainer(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  borderRadius: BorderRadius.circular(15),
                  child: partnersAsync.when(
                    data: (partners) {
                      return DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: _selectedPartnerId,
                          isExpanded: true,
                          dropdownColor: isDark ? const Color(0xFF1E293B) : Colors.white,
                          icon: Icon(Icons.arrow_drop_down, color: textColor),
                          style: TextStyle(color: textColor, fontSize: 16, fontWeight: FontWeight.bold),
                          hint: Text('Internal Warehouse (Hub)', style: TextStyle(color: textColor.withValues(alpha: 0.7))),
                          items: [
                            DropdownMenuItem<String>(
                              value: null,
                              child: Text('Internal Warehouse (Hub)', style: TextStyle(color: textColor)),
                            ),
                            ...partners.map((p) => DropdownMenuItem(
                              value: p.id,
                              child: Text('${p.name} (Spoke)', style: TextStyle(color: textColor)),
                            )),
                          ],
                          onChanged: (val) {
                            setState(() {
                              _selectedPartnerId = val;
                            });
                          },
                        ),
                      );
                    },
                    loading: () => const Padding(
                      padding: EdgeInsets.all(12.0),
                      child: Text('Loading partners...'),
                    ),
                    error: (err, stack) => Text('Error loading partners: $err', style: const TextStyle(color: Colors.redAccent)),
                  ),
                ),
              ),
              
              // Inventory List
              Expanded(
                child: inventoryAsync.when(
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (err, stack) => Center(child: Text('Error: $err', style: const TextStyle(color: Colors.redAccent))),
                  data: (items) {
                    final filteredItems = items.where((i) {
                      final matchesSearch = i.name.toLowerCase().contains(_searchQuery) || 
                                            i.sku.toLowerCase().contains(_searchQuery);
                      final matchesPartner = i.partnerId == _selectedPartnerId;
                      return matchesSearch && matchesPartner;
                    }).toList();
                    
                    if (filteredItems.isEmpty) {
                      return Center(
                        child: Text('No items found in stock.', style: TextStyle(color: textColor.withValues(alpha: 0.7))),
                      );
                    }
                    
                    return ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: filteredItems.length,
                      itemBuilder: (context, index) {
                        final item = filteredItems[index];
                        final partner = partnersAsync.value?.where((p) => p.id == item.partnerId).firstOrNull;
                        return _buildInventoryCard(item, partner, partnersAsync.value ?? [], items, isDark, textColor);
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInventoryCard(InventoryItem item, Partner? partner, List<Partner> allPartners, List<InventoryItem> allItems, bool isDark, Color textColor) {
    final currencyFormat = NumberFormat.currency(symbol: '₦', decimalDigits: 0);
    final isLowStock = item.currentStock <= item.minimumStockLevel;
    final isOutOfStock = item.currentStock <= 0;
    
    Color statusColor = const Color(0xFF10B981); // Green
    String statusText = 'In Stock';
    
    if (isOutOfStock) {
      statusColor = Colors.redAccent;
      statusText = 'Out of Stock';
    } else if (isLowStock) {
      statusColor = const Color(0xFFF59E0B); // Orange
      statusText = 'Low Stock';
    }

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassContainer(
        padding: const EdgeInsets.all(16),
        borderRadius: BorderRadius.circular(15),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    item.name,
                    style: TextStyle(color: textColor, fontWeight: FontWeight.bold, fontSize: 18),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: statusColor.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: statusColor.withValues(alpha: 0.5)),
                  ),
                  child: Text(
                    statusText,
                    style: TextStyle(color: statusColor, fontWeight: FontWeight.bold, fontSize: 12),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Text('SKU: ${item.sku}', style: TextStyle(color: textColor.withValues(alpha: 0.7), fontSize: 13)),
                if (partner != null) ...[
                  const Spacer(),
                  Icon(Icons.local_shipping, size: 14, color: textColor.withValues(alpha: 0.5)),
                  const SizedBox(width: 4),
                  Text(partner.name, style: TextStyle(color: textColor.withValues(alpha: 0.8), fontSize: 12)),
                ],
                if (partner == null) ...[
                  const Spacer(),
                  Text(currencyFormat.format(item.unitPrice), style: TextStyle(color: textColor.withValues(alpha: 0.9), fontWeight: FontWeight.w600)),
                ]
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.inventory_2_rounded, size: 20, color: statusColor),
                    const SizedBox(width: 8),
                    Text(
                      '${item.currentStock}',
                      style: TextStyle(color: textColor, fontSize: 24, fontWeight: FontWeight.bold),
                    ),
                    Text(
                      ' units',
                      style: TextStyle(color: textColor.withValues(alpha: 0.6), fontSize: 14),
                    ),
                  ],
                ),
                Row(
                  children: [
                    // Only show Deduct/Restock for internal warehouse (unless you want it everywhere)
                    if (partner == null) ...[
                       ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.blueAccent.withValues(alpha: 0.2),
                          foregroundColor: Colors.blueAccent,
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        onPressed: isOutOfStock ? null : () => showStockTransferModal(context, item, allPartners, allItems),
                        icon: const Icon(Icons.swap_horiz, size: 16),
                        label: const Text('Transfer'),
                      ),
                      const SizedBox(width: 8),
                    ],
                    if (partner == null || partner != null) ...[
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF10B981).withValues(alpha: 0.2),
                          foregroundColor: const Color(0xFF10B981),
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        onPressed: () => showStockAdjustmentModal(context, item, 'IN'),
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Restock'),
                      ),
                    ]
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