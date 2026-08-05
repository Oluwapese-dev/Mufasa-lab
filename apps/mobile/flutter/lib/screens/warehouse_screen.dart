import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/inventory_provider.dart';
import '../providers/theme_provider.dart';
import '../models/product.dart';
import '../models/logistics_partner.dart';
import '../models/partner_inventory.dart';
import '../widgets/stock_transfer_modal.dart';
import '../widgets/stock_adjustment_modal.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/app_background.dart';

class WarehouseScreen extends ConsumerStatefulWidget {
  const WarehouseScreen({super.key});

  @override
  ConsumerState<WarehouseScreen> createState() => _WarehouseScreenState();
}

class _WarehouseScreenState extends ConsumerState<WarehouseScreen> {
  String? _selectedPartnerId;
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    final productsAsync = ref.watch(productsProvider);
    final partnersAsync = ref.watch(logisticsPartnersProvider);
    final partnerInvAsync = ref.watch(partnerInventoriesProvider);
    final isDark = ref.watch(themeProvider) == ThemeMode.dark;

    return Scaffold(
      appBar: const DashboardAppBar(title: 'Warehouse & Inventory'),
      drawer: const DashboardDrawer(currentRoute: 'warehouse'),
      extendBodyBehindAppBar: true,
      body: AppBackground(
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) {
              final isDesktop = constraints.maxWidth >= 900;
              
              Widget locationFilter = GlassContainer(
                padding: const EdgeInsets.all(20),
                borderRadius: BorderRadius.circular(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(Icons.inventory_2_rounded, 
                             color: isDark ? Colors.blueAccent : Colors.blue.shade700, 
                             size: 28),
                        const SizedBox(width: 12),
                        Text(
                          'Locations',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            color: isDark ? Colors.white : Colors.black87,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    _buildSidebarItem(
                      title: 'Internal Hub',
                      icon: Icons.home_work_rounded,
                      isSelected: _selectedPartnerId == null,
                      isDark: isDark,
                      onTap: () => setState(() => _selectedPartnerId = null),
                    ),
                    const SizedBox(height: 24),
                    Text(
                      'LOGISTICS PARTNERS',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                        color: isDark ? Colors.white54 : Colors.black54,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Expanded(
                      child: partnersAsync.when(
                        data: (partners) => ListView.separated(
                          itemCount: partners.length,
                          separatorBuilder: (c, i) => const SizedBox(height: 8),
                          itemBuilder: (context, index) {
                            final p = partners[index];
                            return _buildSidebarItem(
                              title: p.companyName,
                              icon: Icons.local_shipping_rounded,
                              isSelected: _selectedPartnerId == p.id,
                              isDark: isDark,
                              onTap: () => setState(() => _selectedPartnerId = p.id),
                            );
                          },
                        ),
                        loading: () => const Center(child: CircularProgressIndicator()),
                        error: (e, st) => Center(child: Text('Error: $e')),
                      ),
                    ),
                  ],
                ),
              );

              Widget locationFilterMobile = GlassContainer(
                padding: const EdgeInsets.all(12),
                borderRadius: BorderRadius.circular(16),
                margin: const EdgeInsets.only(bottom: 16),
                child: partnersAsync.when(
                  data: (partners) => SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _buildMobileFilterChip(
                          title: 'Internal Hub',
                          icon: Icons.home_work_rounded,
                          isSelected: _selectedPartnerId == null,
                          isDark: isDark,
                          onTap: () => setState(() => _selectedPartnerId = null),
                        ),
                        const SizedBox(width: 8),
                        ...partners.map((p) => Padding(
                          padding: const EdgeInsets.only(right: 8.0),
                          child: _buildMobileFilterChip(
                            title: p.companyName,
                            icon: Icons.local_shipping_rounded,
                            isSelected: _selectedPartnerId == p.id,
                            isDark: isDark,
                            onTap: () => setState(() => _selectedPartnerId = p.id),
                          ),
                        )).toList(),
                      ],
                    ),
                  ),
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (e, st) => const Text('Error loading locations'),
                ),
              );

              Widget mainContent = Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (!isDesktop) locationFilterMobile,
                  // Top Header & Search
                  GlassContainer(
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                    borderRadius: BorderRadius.circular(24),
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(
                            onChanged: (val) => setState(() => _searchQuery = val),
                            style: TextStyle(color: isDark ? Colors.white : Colors.black87),
                            decoration: InputDecoration(
                              hintText: 'Search products by name or SKU...',
                              hintStyle: TextStyle(color: isDark ? Colors.white54 : Colors.black54),
                              prefixIcon: Icon(Icons.search, color: isDark ? Colors.white54 : Colors.black54),
                              border: InputBorder.none,
                            ),
                          ),
                        ),
                        if (_selectedPartnerId == null)
                          ElevatedButton.icon(
                            icon: const Icon(Icons.add_rounded),
                            label: isDesktop ? const Text('Add Product') : const SizedBox.shrink(),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.blueAccent,
                              foregroundColor: Colors.white,
                              elevation: 0,
                              padding: EdgeInsets.symmetric(horizontal: isDesktop ? 24 : 16, vertical: 18),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                            ),
                            onPressed: () {
                              // TODO: Implement Add Product
                            },
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  
                  // Product Grid
                  Expanded(
                    child: productsAsync.when(
                      data: (products) {
                        return partnerInvAsync.when(
                          data: (partnerInventories) {
                            List<dynamic> displayItems = [];
                            if (_selectedPartnerId == null) {
                              displayItems = products;
                            } else {
                              displayItems = partnerInventories
                                  .where((pi) => pi.logisticsPartnerId == _selectedPartnerId)
                                  .toList();
                            }

                            // Apply Search
                            if (_searchQuery.isNotEmpty) {
                              displayItems = displayItems.where((item) {
                                if (item is Product) {
                                  return item.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
                                      (item.sku?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);
                                } else if (item is PartnerInventory) {
                                  final p = products.firstWhere((prod) => prod.id == item.productId, orElse: () => Product(id: '', name: ''));
                                  return p.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
                                      (p.sku?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);
                                }
                                return false;
                              }).toList();
                            }

                            if (displayItems.isEmpty) {
                              return Center(
                                child: Text('No products found.', 
                                  style: TextStyle(color: isDark ? Colors.white54 : Colors.black54, fontSize: 18)),
                              );
                            }

                            return GridView.builder(
                              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                                maxCrossAxisExtent: 380, // Responsive width
                                childAspectRatio: 1.25,
                                crossAxisSpacing: 20,
                                mainAxisSpacing: 20,
                              ),
                              itemCount: displayItems.length,
                              itemBuilder: (context, index) {
                                final item = displayItems[index];
                                if (item is Product) {
                                  return _HubItemCard(product: item, isDark: isDark);
                                } else if (item is PartnerInventory) {
                                  final product = products.firstWhere(
                                      (p) => p.id == item.productId,
                                      orElse: () => Product(id: '', name: 'Unknown'));
                                  return _PartnerItemCard(inventory: item, product: product, isDark: isDark);
                                }
                                return const SizedBox();
                              },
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
                ],
              );

              if (isDesktop) {
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 280,
                      margin: const EdgeInsets.all(16),
                      child: locationFilter,
                    ),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(8, 16, 24, 16),
                        child: mainContent,
                      ),
                    ),
                  ],
                );
              } else {
                return Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: mainContent,
                );
              }
            },
          ),
        ),
      ),
    );
  }

  Widget _buildSidebarItem({
    required String title,
    required IconData icon,
    required bool isSelected,
    required bool isDark,
    required VoidCallback onTap,
  }) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
          decoration: BoxDecoration(
            color: isSelected 
                ? (isDark ? Colors.blueAccent.withOpacity(0.2) : Colors.blue.withOpacity(0.1)) 
                : Colors.transparent,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: isSelected 
                  ? (isDark ? Colors.blueAccent.withOpacity(0.5) : Colors.blue.withOpacity(0.3))
                  : Colors.transparent,
            ),
          ),
          child: Row(
            children: [
              Icon(
                icon, 
                color: isSelected 
                    ? (isDark ? Colors.blueAccent : Colors.blue.shade700) 
                    : (isDark ? Colors.white54 : Colors.black54),
                size: 20,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    color: isSelected 
                        ? (isDark ? Colors.white : Colors.blue.shade800)
                        : (isDark ? Colors.white70 : Colors.black87),
                    fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                    fontSize: 15,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMobileFilterChip({
    required String title,
    required IconData icon,
    required bool isSelected,
    required bool isDark,
    required VoidCallback onTap,
  }) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 16),
          decoration: BoxDecoration(
            color: isSelected 
                ? (isDark ? Colors.blueAccent.withOpacity(0.2) : Colors.blue.withOpacity(0.1)) 
                : Colors.transparent,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: isSelected 
                  ? (isDark ? Colors.blueAccent.withOpacity(0.5) : Colors.blue.withOpacity(0.3))
                  : (isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.05)),
            ),
          ),
          child: Row(
            children: [
              Icon(
                icon, 
                color: isSelected 
                    ? (isDark ? Colors.blueAccent : Colors.blue.shade700) 
                    : (isDark ? Colors.white54 : Colors.black54),
                size: 16,
              ),
              const SizedBox(width: 8),
              Text(
                title,
                style: TextStyle(
                  color: isSelected 
                      ? (isDark ? Colors.white : Colors.blue.shade800)
                      : (isDark ? Colors.white70 : Colors.black87),
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  fontSize: 14,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HubItemCard extends StatefulWidget {
  final Product product;
  final bool isDark;

  const _HubItemCard({required this.product, required this.isDark});

  @override
  State<_HubItemCard> createState() => _HubItemCardState();
}

class _HubItemCardState extends State<_HubItemCard> {
  bool _isHovered = false;

  @override
  Widget build(BuildContext context) {
    final isLowStock = widget.product.stockQuantity < 10;
    
    return MouseRegion(
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        transform: Matrix4.translationValues(0, _isHovered ? -5 : 0, 0),
        child: GlassContainer(
          padding: const EdgeInsets.all(20.0),
          borderRadius: BorderRadius.circular(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: isLowStock ? Colors.redAccent.withOpacity(0.2) : Colors.green.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      isLowStock ? 'Low Stock' : 'In Stock',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isLowStock ? Colors.redAccent : Colors.green,
                      ),
                    ),
                  ),
                  if (widget.product.sku != null)
                    Text('SKU: ${widget.product.sku}', 
                        style: TextStyle(color: widget.isDark ? Colors.white54 : Colors.black54, fontSize: 12)),
                ],
              ),
              const Spacer(),
              Text(
                widget.product.name, 
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 20, 
                  fontWeight: FontWeight.w800,
                  color: widget.isDark ? Colors.white : Colors.black87,
                )
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('HUB STOCK', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1, color: widget.isDark ? Colors.white54 : Colors.black54)),
                      Text(
                        '${widget.product.stockQuantity}', 
                        style: TextStyle(
                          fontSize: 32, 
                          fontWeight: FontWeight.w900,
                          color: isLowStock ? Colors.redAccent : (widget.isDark ? Colors.white : Colors.black87),
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove_circle_outline),
                        color: Colors.orange,
                        tooltip: 'Deduct Stock',
                        onPressed: () => showStockAdjustmentModal(context, widget.product, 'OUT'),
                      ),
                      IconButton(
                        icon: const Icon(Icons.add_circle_outline),
                        color: Colors.green,
                        tooltip: 'Restock',
                        onPressed: () => showStockAdjustmentModal(context, widget.product, 'IN'),
                      ),
                      IconButton(
                        icon: const Icon(Icons.send_rounded),
                        color: Colors.blueAccent,
                        tooltip: 'Transfer to Partner',
                        style: IconButton.styleFrom(backgroundColor: Colors.blueAccent.withOpacity(0.1)),
                        onPressed: () {
                          showDialog(
                            context: context,
                            builder: (context) => StockTransferModal(product: widget.product),
                          );
                        },
                      ),
                    ],
                  )
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PartnerItemCard extends StatefulWidget {
  final PartnerInventory inventory;
  final Product product;
  final bool isDark;

  const _PartnerItemCard({required this.inventory, required this.product, required this.isDark});

  @override
  State<_PartnerItemCard> createState() => _PartnerItemCardState();
}

class _PartnerItemCardState extends State<_PartnerItemCard> {
  bool _isHovered = false;

  @override
  Widget build(BuildContext context) {
    final isLowStock = widget.inventory.stockQuantity < 10;
    
    return MouseRegion(
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        transform: Matrix4.translationValues(0, _isHovered ? -5 : 0, 0),
        child: GlassContainer(
          padding: const EdgeInsets.all(20.0),
          borderRadius: BorderRadius.circular(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: isLowStock ? Colors.orange.withOpacity(0.2) : Colors.green.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      isLowStock ? 'Low Stock' : 'In Stock',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isLowStock ? Colors.orange : Colors.green,
                      ),
                    ),
                  ),
                  if (widget.product.sku != null)
                    Text('SKU: ${widget.product.sku}', 
                        style: TextStyle(color: widget.isDark ? Colors.white54 : Colors.black54, fontSize: 12)),
                ],
              ),
              const Spacer(),
              Text(
                widget.product.name, 
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 20, 
                  fontWeight: FontWeight.w800,
                  color: widget.isDark ? Colors.white : Colors.black87,
                )
              ),
              const SizedBox(height: 16),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('PARTNER STOCK', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1, color: widget.isDark ? Colors.white54 : Colors.black54)),
                  Text(
                    '${widget.inventory.stockQuantity}', 
                    style: TextStyle(
                      fontSize: 32, 
                      fontWeight: FontWeight.w900,
                      color: isLowStock ? Colors.orange : (widget.isDark ? Colors.white : Colors.black87),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}