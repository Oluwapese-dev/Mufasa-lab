import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_inventory_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/auth_provider.dart';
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
  String _selectedStockFilter = 'ALL'; // 'ALL', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'

  void _showGlassRestockDialog(
    BuildContext context, {
    PartnerInventoryItem? item,
    List<Product>? allProducts,
    String? userPartnerId,
    bool isAllAccess = false,
  }) {
    final qtyController = TextEditingController(text: '20');
    final notesController = TextEditingController();
    Product? selectedProduct;
    String? selectedPartnerId = item?.partnerId ?? userPartnerId;

    if (item != null && allProducts != null && allProducts.isNotEmpty) {
      selectedProduct = allProducts.firstWhere(
        (p) => p.id == item.productId,
        orElse: () => allProducts.first,
      );
    }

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
                              color: const Color(0xFF10B981).withValues(alpha: 0.15),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Icon(Icons.add_shopping_cart_rounded, color: Color(0xFF10B981), size: 20),
                          ),
                          const SizedBox(width: 12),
                          const Text(
                            'Request Stock Restock',
                            style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ],
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, color: Colors.white54, size: 20),
                        onPressed: () => Navigator.pop(dialogCtx),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  if (item != null) ...[
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.06),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.white12),
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: const Color(0xFF34D399).withValues(alpha: 0.15),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Icon(Icons.inventory_2_rounded, color: Color(0xFF34D399), size: 20),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.productName,
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                                ),
                                const SizedBox(height: 2),
                                Row(
                                  children: [
                                    if (item.productSku != null)
                                      Text(
                                        'SKU: ${item.productSku} • ',
                                        style: const TextStyle(fontSize: 11, color: Colors.white54),
                                      ),
                                    Text(
                                      'Current Hub: ${item.stockQuantity} units',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                        color: item.stockQuantity > 0 ? const Color(0xFF34D399) : const Color(0xFFEF4444),
                                      ),
                                    ),
                                  ],
                                ),
                                if (item.partnerName != null)
                                  Padding(
                                    padding: const EdgeInsets.only(top: 2),
                                    child: Text(
                                      'Hub: ${item.partnerName}',
                                      style: const TextStyle(fontSize: 11, color: Color(0xFF93C5FD)),
                                    ),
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
                              return const Text('No products found in catalog.', style: TextStyle(color: Colors.redAccent));
                            }
                            selectedProduct ??= products.first;
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Select Product', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                                const SizedBox(height: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withValues(alpha: 0.06),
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
                                        child: Text(
                                          isAllAccess
                                              ? '${p.name} (HQ: ${p.stockQuantity})'
                                              : p.name,
                                          style: const TextStyle(color: Colors.white, fontSize: 13),
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      )).toList(),
                                      onChanged: (val) {
                                        setDialogState(() {
                                          selectedProduct = val;
                                        });
                                      },
                                    ),
                                  ),
                                ),
                              ],
                            );
                          },
                          loading: () => const Center(child: CircularProgressIndicator()),
                          error: (err, _) => Text('Error: $err', style: const TextStyle(color: Colors.redAccent)),
                        );
                      },
                    ),
                  ],

                  if (isAllAccess) ...[
                    const SizedBox(height: 14),
                    Consumer(
                      builder: (context, ref, child) {
                        return ref.watch(logisticsPartnersProvider).when(
                          data: (partners) {
                            selectedPartnerId ??= partners.isNotEmpty ? partners.first.id : null;
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Target Partner Hub', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                                const SizedBox(height: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withValues(alpha: 0.06),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(color: Colors.white12),
                                  ),
                                  child: DropdownButtonHideUnderline(
                                    child: DropdownButton<String>(
                                      value: selectedPartnerId,
                                      isExpanded: true,
                                      dropdownColor: const Color(0xFF1E293B),
                                      style: const TextStyle(color: Colors.white),
                                      items: partners.map((p) => DropdownMenuItem(
                                        value: p.id,
                                        child: Text(
                                          '${p.companyName} (${p.region})',
                                          style: const TextStyle(color: Colors.white, fontSize: 13),
                                        ),
                                      )).toList(),
                                      onChanged: (val) {
                                        setDialogState(() {
                                          selectedPartnerId = val;
                                        });
                                      },
                                    ),
                                  ),
                                ),
                              ],
                            );
                          },
                          loading: () => const SizedBox.shrink(),
                          error: (_, __) => const SizedBox.shrink(),
                        );
                      },
                    ),
                  ],

                  const SizedBox(height: 16),
                  const Text('Quantity Needed (Units)', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  TextField(
                    controller: qtyController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                    decoration: InputDecoration(
                      hintText: 'e.g. 50',
                      hintStyle: const TextStyle(color: Colors.white30),
                      filled: true,
                      fillColor: Colors.white.withValues(alpha: 0.06),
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

                  const SizedBox(height: 14),
                  const Text('Notes / Reason (Optional)', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  TextField(
                    controller: notesController,
                    maxLines: 2,
                    style: const TextStyle(color: Colors.white, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: 'e.g. High weekend demand expected',
                      hintStyle: const TextStyle(color: Colors.white30, fontSize: 13),
                      filled: true,
                      fillColor: Colors.white.withValues(alpha: 0.06),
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
                          final hubId = selectedPartnerId ?? item?.partnerId;

                          if (qty <= 0) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text('Please enter a valid quantity greater than 0.')),
                            );
                            return;
                          }

                          if (pId == null) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text('Please select a product.')),
                            );
                            return;
                          }

                          Navigator.pop(dialogCtx);
                          try {
                            await ref.read(restockRequestProvider.notifier).requestRestock(
                              productId: pId,
                              quantity: qty,
                              partnerId: hubId,
                              notes: notesController.text.trim().isEmpty ? null : notesController.text.trim(),
                            );
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text('Restock request for $qty units submitted successfully!'),
                                  backgroundColor: const Color(0xFF10B981),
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

  Widget _buildStatCard({
    required String title,
    required String value,
    required IconData icon,
    required Color color,
    String? subtitle,
  }) {
    return Expanded(
      child: GlassContainer(
        borderRadius: BorderRadius.circular(16),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  title,
                  style: const TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.w600),
                ),
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: color.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(icon, color: color, size: 14),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              value,
              style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900),
            ),
            if (subtitle != null) ...[
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.w600),
              ),
            ],
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final inventoryState = ref.watch(partnerInventoryProvider);
    final isRequesting = ref.watch(restockRequestProvider);
    final authProfileAsync = ref.watch(authProfileProvider);
    final authProfile = authProfileAsync.value;
    final isAllAccess = authProfile?.isAllAccess ?? false;
    final userPartnerId = authProfile?.logisticsPartnerId;

    final allProductsAsync = ref.watch(productsProvider);
    final allProducts = allProductsAsync.value;

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: DashboardAppBar(
        title: 'Partner Inventory',
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded),
            onPressed: () => _showGlassRestockDialog(
              context,
              allProducts: allProducts,
              userPartnerId: userPartnerId,
              isAllAccess: isAllAccess,
            ),
            tooltip: 'Request Restock',
          ),
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            onPressed: () => ref.read(partnerInventoryProvider.notifier).refresh(),
            tooltip: 'Refresh Inventory',
          ),
        ],
      ),
      drawer: const DashboardDrawer(currentRoute: 'partner_inventory'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              if (isRequesting) const LinearProgressIndicator(color: Color(0xFF10B981)),
              Expanded(
                child: inventoryState.when(
                  data: (items) {
                    // Extract unique hubs
                    final hubs = <String>{'ALL'};
                    for (final i in items) {
                      if (i.partnerName != null && i.partnerName!.isNotEmpty) {
                        hubs.add(i.partnerName!);
                      }
                    }

                    // Calculate summary metrics
                    int totalHubStock = 0;
                    final Set<String> distinctProducts = {};
                    int lowStockCount = 0;
                    int outOfStockCount = 0;
                    int hqWarehouseAvailable = 0;

                    for (final item in items) {
                      totalHubStock += item.stockQuantity;
                      distinctProducts.add(item.productId);
                      if (item.stockQuantity == 0) {
                        outOfStockCount++;
                      } else if (item.stockQuantity < 10) {
                        lowStockCount++;
                      }
                    }

                    if (allProducts != null) {
                      for (final p in allProducts) {
                        hqWarehouseAvailable += p.stockQuantity;
                      }
                    }

                    // Apply filters
                    final filteredItems = items.where((item) {
                      final name = item.productName.toLowerCase();
                      final sku = (item.productSku ?? '').toLowerCase();
                      final cat = (item.category ?? '').toLowerCase();
                      final hub = (item.partnerName ?? '').toLowerCase();
                      final q = _searchQuery.toLowerCase();

                      final matchesSearch = _searchQuery.isEmpty ||
                          name.contains(q) ||
                          sku.contains(q) ||
                          cat.contains(q) ||
                          hub.contains(q);

                      final matchesHub = _selectedHubFilter == 'ALL' || item.partnerName == _selectedHubFilter;

                      bool matchesStock = true;
                      if (_selectedStockFilter == 'IN_STOCK') {
                        matchesStock = item.stockQuantity >= 10;
                      } else if (_selectedStockFilter == 'LOW_STOCK') {
                        matchesStock = item.stockQuantity > 0 && item.stockQuantity < 10;
                      } else if (_selectedStockFilter == 'OUT_OF_STOCK') {
                        matchesStock = item.stockQuantity == 0;
                      }

                      return matchesSearch && matchesHub && matchesStock;
                    }).toList();

                    return Column(
                      children: [
                        // Summary Stat Cards Row
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                          child: Row(
                            children: [
                              _buildStatCard(
                                title: 'Hub Stock',
                                value: '$totalHubStock',
                                icon: Icons.inventory_2_rounded,
                                color: const Color(0xFF10B981),
                                subtitle: '${distinctProducts.length} products',
                              ),
                              const SizedBox(width: 8),
                              _buildStatCard(
                                title: 'Needs Restock',
                                value: '${lowStockCount + outOfStockCount}',
                                icon: Icons.warning_amber_rounded,
                                color: (lowStockCount + outOfStockCount) > 0 ? const Color(0xFFEF4444) : const Color(0xFF10B981),
                                subtitle: '$outOfStockCount out of stock',
                              ),
                              if (isAllAccess) ...[
                                const SizedBox(width: 8),
                                _buildStatCard(
                                  title: 'HQ Available',
                                  value: '$hqWarehouseAvailable',
                                  icon: Icons.warehouse_rounded,
                                  color: const Color(0xFF3B82F6),
                                  subtitle: 'At central hub',
                                ),
                              ],
                            ],
                          ),
                        ),

                        // Search & Filters Row
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
                          child: Column(
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Container(
                                      height: 42,
                                      decoration: BoxDecoration(
                                        color: Colors.white.withValues(alpha: 0.06),
                                        borderRadius: BorderRadius.circular(12),
                                        border: Border.all(color: Colors.white12),
                                      ),
                                      child: TextField(
                                        style: const TextStyle(color: Colors.white, fontSize: 13),
                                        decoration: const InputDecoration(
                                          hintText: 'Search product, SKU, category...',
                                          hintStyle: TextStyle(color: Colors.white38, fontSize: 12),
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
                                      height: 42,
                                      padding: const EdgeInsets.symmetric(horizontal: 10),
                                      decoration: BoxDecoration(
                                        color: Colors.white.withValues(alpha: 0.06),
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
                              const SizedBox(height: 8),
                              // Filter Chips
                              SingleChildScrollView(
                                scrollDirection: Axis.horizontal,
                                child: Row(
                                  children: [
                                    _buildFilterChip('ALL', 'All Items (${items.length})'),
                                    const SizedBox(width: 6),
                                    _buildFilterChip('IN_STOCK', 'In Stock (>=10)', color: const Color(0xFF10B981)),
                                    const SizedBox(width: 6),
                                    _buildFilterChip('LOW_STOCK', 'Low Stock (<10)', color: const Color(0xFFF59E0B)),
                                    const SizedBox(width: 6),
                                    _buildFilterChip('OUT_OF_STOCK', 'Out of Stock (0)', color: const Color(0xFFEF4444)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),

                        // List of Partner Inventory items
                        Expanded(
                          child: filteredItems.isEmpty
                              ? Center(
                                  child: Padding(
                                    padding: const EdgeInsets.all(32),
                                    child: Column(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        const Icon(Icons.inventory_2_outlined, size: 56, color: Colors.white38),
                                        const SizedBox(height: 16),
                                        Text(
                                          items.isEmpty ? 'No partner inventory recorded' : 'No products match filters',
                                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                                          textAlign: TextAlign.center,
                                        ),
                                        const SizedBox(height: 8),
                                        const Text(
                                          'Use the Request Restock button below to request stock from HQ warehouse.',
                                          style: TextStyle(color: Colors.white54, fontSize: 12),
                                          textAlign: TextAlign.center,
                                        ),
                                        const SizedBox(height: 20),
                                        ElevatedButton.icon(
                                          onPressed: () => _showGlassRestockDialog(
                                            context,
                                            allProducts: allProducts,
                                            userPartnerId: userPartnerId,
                                            isAllAccess: isAllAccess,
                                          ),
                                          icon: const Icon(Icons.add_shopping_cart, size: 18),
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
                                  color: const Color(0xFF10B981),
                                  onRefresh: () async {
                                    await ref.read(partnerInventoryProvider.notifier).refresh();
                                    ref.invalidate(productsProvider);
                                  },
                                  child: ListView.builder(
                                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 20),
                                    itemCount: filteredItems.length,
                                    itemBuilder: (context, index) {
                                      final item = filteredItems[index];
                                      final qty = item.stockQuantity;
                                      final isOutOfStock = qty == 0;
                                      final isLowStock = qty > 0 && qty < 10;
                                      final isMedium = qty >= 10 && qty < 25;

                                      final statusColor = isOutOfStock
                                          ? const Color(0xFFEF4444)
                                          : isLowStock
                                              ? const Color(0xFFF97316)
                                              : isMedium
                                                  ? const Color(0xFFF59E0B)
                                                  : const Color(0xFF10B981);

                                      final statusText = isOutOfStock
                                          ? 'Out of Stock'
                                          : isLowStock
                                              ? 'Low Stock'
                                              : isMedium
                                                  ? 'Adequate'
                                                  : 'In Stock';

                                      return Padding(
                                        padding: const EdgeInsets.only(bottom: 10),
                                        child: GlassContainer(
                                          borderRadius: BorderRadius.circular(16),
                                          padding: const EdgeInsets.all(14.0),
                                          child: Row(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              // Product Icon / Image
                                              Container(
                                                width: 44,
                                                height: 44,
                                                decoration: BoxDecoration(
                                                  color: statusColor.withValues(alpha: 0.15),
                                                  borderRadius: BorderRadius.circular(12),
                                                  border: Border.all(color: statusColor.withValues(alpha: 0.3)),
                                                ),
                                                child: Icon(Icons.inventory_2_rounded, color: statusColor, size: 22),
                                              ),
                                              const SizedBox(width: 12),

                                              // Main Details
                                              Expanded(
                                                child: Column(
                                                  crossAxisAlignment: CrossAxisAlignment.start,
                                                  children: [
                                                    Text(
                                                      item.productName,
                                                      style: const TextStyle(
                                                        fontWeight: FontWeight.bold,
                                                        fontSize: 14,
                                                        color: Colors.white,
                                                      ),
                                                    ),
                                                    const SizedBox(height: 3),
                                                    Row(
                                                      children: [
                                                        if (item.productSku != null) ...[
                                                          Text(
                                                            item.productSku!,
                                                            style: const TextStyle(
                                                              fontFamily: 'monospace',
                                                              fontSize: 11,
                                                              color: Colors.white54,
                                                              fontWeight: FontWeight.w600,
                                                            ),
                                                          ),
                                                          const SizedBox(width: 6),
                                                        ],
                                                        if (item.category != null)
                                                          Container(
                                                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                                                            decoration: BoxDecoration(
                                                              color: Colors.white.withValues(alpha: 0.08),
                                                              borderRadius: BorderRadius.circular(4),
                                                            ),
                                                            child: Text(
                                                              item.category!,
                                                              style: const TextStyle(color: Colors.white70, fontSize: 9, fontWeight: FontWeight.bold),
                                                            ),
                                                          ),
                                                      ],
                                                    ),
                                                    const SizedBox(height: 6),
                                                    Wrap(
                                                      spacing: 6,
                                                      runSpacing: 4,
                                                      children: [
                                                        if (item.partnerName != null)
                                                          Container(
                                                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                                            decoration: BoxDecoration(
                                                              color: const Color(0xFF3B82F6).withValues(alpha: 0.15),
                                                              borderRadius: BorderRadius.circular(6),
                                                              border: Border.all(color: const Color(0xFF3B82F6).withValues(alpha: 0.3)),
                                                            ),
                                                            child: Text(
                                                              '${item.partnerName}${item.partnerRegion != null ? ' (${item.partnerRegion})' : ''}',
                                                              style: const TextStyle(color: Color(0xFF93C5FD), fontSize: 10, fontWeight: FontWeight.bold),
                                                            ),
                                                          ),
                                                        Container(
                                                          padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                                          decoration: BoxDecoration(
                                                            color: statusColor.withValues(alpha: 0.15),
                                                            borderRadius: BorderRadius.circular(6),
                                                            border: Border.all(color: statusColor.withValues(alpha: 0.3)),
                                                          ),
                                                          child: Text(
                                                            'Hub: $qty units ($statusText)',
                                                            style: TextStyle(color: statusColor, fontSize: 10, fontWeight: FontWeight.bold),
                                                          ),
                                                        ),
                                                        if (item.warehouseStock > 0)
                                                          Container(
                                                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                                            decoration: BoxDecoration(
                                                              color: Colors.white.withValues(alpha: 0.06),
                                                              borderRadius: BorderRadius.circular(6),
                                                            ),
                                                            child: Text(
                                                              'HQ: ${item.warehouseStock} avail',
                                                              style: const TextStyle(color: Colors.white60, fontSize: 10),
                                                            ),
                                                          ),
                                                      ],
                                                    ),
                                                  ],
                                                ),
                                              ),

                                              const SizedBox(width: 8),

                                              // Action
                                              OutlinedButton.icon(
                                                onPressed: () => _showGlassRestockDialog(
                                                  context,
                                                  item: item,
                                                  allProducts: allProducts,
                                                  userPartnerId: userPartnerId,
                                                  isAllAccess: isAllAccess,
                                                ),
                                                icon: const Icon(Icons.add, size: 13, color: Color(0xFF34D399)),
                                                label: const Text('Restock', style: TextStyle(color: Color(0xFF34D399), fontSize: 11, fontWeight: FontWeight.bold)),
                                                style: OutlinedButton.styleFrom(
                                                  side: const BorderSide(color: Color(0xFF34D399)),
                                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                                  visualDensity: VisualDensity.compact,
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
                  loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF10B981))),
                  error: (e, s) => Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(Icons.error_outline, size: 48, color: Colors.redAccent),
                          const SizedBox(height: 12),
                          Text('Error loading inventory: $e', style: const TextStyle(color: Colors.redAccent), textAlign: TextAlign.center),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: () => ref.read(partnerInventoryProvider.notifier).refresh(),
                            child: const Text('Retry'),
                          ),
                        ],
                      ),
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

  Widget _buildFilterChip(String key, String label, {Color? color}) {
    final isSelected = _selectedStockFilter == key;
    final chipColor = color ?? const Color(0xFF3B82F6);

    return InkWell(
      onTap: () => setState(() => _selectedStockFilter = key),
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: isSelected ? chipColor.withValues(alpha: 0.25) : Colors.white.withValues(alpha: 0.05),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? chipColor : Colors.white12,
            width: isSelected ? 1.2 : 1.0,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? Colors.white : Colors.white60,
            fontSize: 11,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ),
    );
  }
}
