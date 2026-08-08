import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_warehouse_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/auth_provider.dart';
import '../models/product.dart';
import '../models/logistics_partner.dart';
import '../models/partner_inventory.dart';
import '../widgets/glass_container.dart';
import '../widgets/partner_item_card.dart';
import '../providers/theme_provider.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
import 'package:intl/intl.dart';

class PartnerWarehouseScreen extends ConsumerStatefulWidget {
  const PartnerWarehouseScreen({super.key});

  @override
  ConsumerState<PartnerWarehouseScreen> createState() => _PartnerWarehouseScreenState();
}

class _PartnerWarehouseScreenState extends ConsumerState<PartnerWarehouseScreen> {
  String _searchQuery = '';
  String? _selectedPartnerId;
  bool _showRequests = false;
  String _selectedStockFilter = 'ALL'; 

  void _showGlassRestockDialog(
    BuildContext context, {
    PartnerInventoryItem? item,
    List<Product>? allProducts,
    String? userPartnerId,
    bool isAllAccess = false,
  }) {
    final qtyController = TextEditingController(text: '20');
    final notesController = TextEditingController();
    String? selectedProductId;
    String? dialogPartnerId = item?.partnerId ?? userPartnerId ?? _selectedPartnerId;

    if (item != null && allProducts != null && allProducts.isNotEmpty) {
      selectedProductId = item.productId;
    }

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (dialogCtx, setDialogState) {
          try {
            return Dialog(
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
                            'Request Restock',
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
                            selectedProductId ??= products.first.id;
                            if (!products.any((p) => p.id == selectedProductId)) {
                              selectedProductId = products.first.id;
                            }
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
                                    child: DropdownButton<String>(
                                      value: selectedProductId,
                                      isExpanded: true,
                                      dropdownColor: const Color(0xFF1E293B),
                                      style: const TextStyle(color: Colors.white),
                                      items: products.map((p) => DropdownMenuItem(
                                        value: p.id,
                                        child: Text(
                                          isAllAccess ? '${p.name} (HQ: ${p.stockQuantity})' : p.name,
                                          style: const TextStyle(color: Colors.white, fontSize: 13),
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      )).toList(),
                                      onChanged: (val) {
                                        setDialogState(() {
                                          selectedProductId = val;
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
                            if (dialogPartnerId != null && !partners.any((p) => p.id == dialogPartnerId)) {
                                dialogPartnerId = partners.isNotEmpty ? partners.first.id : null;
                            } else {
                                dialogPartnerId ??= partners.isNotEmpty ? partners.first.id : null;
                            }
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
                                      value: dialogPartnerId,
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
                                          dialogPartnerId = val;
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
                          final pId = item?.productId ?? selectedProductId;
                          final hubId = dialogPartnerId;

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
            );
          } catch (e, st) {
            return Dialog(
              backgroundColor: Colors.white,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: SingleChildScrollView(
                  child: Text('CRASH: $e\n\n$st', style: const TextStyle(color: Colors.red)),
                ),
              ),
            );
          }
        },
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
          mainAxisSize: MainAxisSize.min,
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
                ? (isDark ? Colors.blueAccent.withValues(alpha: 0.2) : Colors.blue.withValues(alpha: 0.1)) 
                : Colors.transparent,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: isSelected 
                  ? (isDark ? Colors.blueAccent.withValues(alpha: 0.5) : Colors.blue.withValues(alpha: 0.3))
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
                ? (isDark ? Colors.blueAccent.withValues(alpha: 0.2) : Colors.blue.withValues(alpha: 0.1)) 
                : Colors.transparent,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: isSelected 
                  ? (isDark ? Colors.blueAccent.withValues(alpha: 0.5) : Colors.blue.withValues(alpha: 0.3))
                  : (isDark ? Colors.white.withValues(alpha: 0.1) : Colors.black.withValues(alpha: 0.05)),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon, 
                color: isSelected 
                    ? (isDark ? Colors.blueAccent : Colors.blue.shade700) 
                    : (isDark ? Colors.white54 : Colors.black54),
                size: 16,
              ),
              const SizedBox(width: 6),
              Text(
                title,
                style: TextStyle(
                  color: isSelected 
                      ? (isDark ? Colors.white : Colors.blue.shade800)
                      : (isDark ? Colors.white70 : Colors.black87),
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  fontSize: 13,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailRow(IconData icon, String? text) {
    if (text == null || text.isEmpty) return const SizedBox.shrink();
    return Row(
      children: [
        Icon(icon, size: 14, color: Colors.grey),
        const SizedBox(width: 6),
        Expanded(child: Text(text, style: const TextStyle(fontSize: 13, color: Colors.white70))),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final inventoryState = ref.watch(partnerWarehouseProvider);
    final isRequesting = ref.watch(restockRequestProvider);
    final authProfileAsync = ref.watch(authProfileProvider);
    final partnersAsync = ref.watch(logisticsPartnersProvider);
    final authProfile = authProfileAsync.value;
    final isAllAccess = authProfile?.isAllAccess ?? false;
    final userPartnerId = authProfile?.logisticsPartnerId;

    final allProductsAsync = ref.watch(productsProvider);
    final allProducts = allProductsAsync.value;

    final isDark = ref.watch(themeProvider) == ThemeMode.dark;
    
    // Auto-select partner if partner user
    if (!isAllAccess && _selectedPartnerId == null && userPartnerId != null) {
      _selectedPartnerId = userPartnerId;
    } else if (isAllAccess && _selectedPartnerId == null) {
      partnersAsync.whenData((partners) {
        if (partners.isNotEmpty) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted && _selectedPartnerId == null) {
              setState(() => _selectedPartnerId = partners.first.id);
            }
          });
        }
      });
    }

    // Fetch requests for selected partner
    final requestsAsync = _selectedPartnerId != null 
        ? ref.watch(partnerStockRequestsProvider(_selectedPartnerId!)) 
        : const AsyncValue.loading();

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Partner Inventory'),
      drawer: const DashboardDrawer(currentRoute: 'partner_warehouse'),
      body: AppBackground(
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) {
              final isDesktop = constraints.maxWidth >= 900;
              final isTablet = constraints.maxWidth >= 600 && constraints.maxWidth < 900;
              final isMobile = constraints.maxWidth < 600;

              Widget sidebarContent = partnersAsync.when(
                data: (partners) {
                  LogisticsPartner? currentPartner;
                  if (_selectedPartnerId != null) {
                    final matchedPartners = partners.where((p) => p.id == _selectedPartnerId).toList();
                    currentPartner = matchedPartners.isNotEmpty ? matchedPartners.first : null;
                  }

                  return GlassContainer(
                    padding: const EdgeInsets.all(20),
                    borderRadius: BorderRadius.circular(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(Icons.storefront_rounded, color: isDark ? Colors.blueAccent : Colors.blue.shade700, size: 28),
                            const SizedBox(width: 12),
                            const Text('Partner Hub', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                          ],
                        ),
                        const SizedBox(height: 24),

                        if (isAllAccess) ...[
                          const Text('SELECT HUB', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                          const SizedBox(height: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.06),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: Colors.white12),
                            ),
                            child: DropdownButtonHideUnderline(
                              child: DropdownButton<String>(
                                value: _selectedPartnerId,
                                isExpanded: true,
                                hint: const Text('Select a Partner', style: TextStyle(color: Colors.white70)),
                                dropdownColor: const Color(0xFF1E293B),
                                style: const TextStyle(color: Colors.white),
                                icon: const Icon(Icons.arrow_drop_down, color: Colors.white70),
                                items: partners.map((p) => DropdownMenuItem(
                                  value: p.id,
                                  child: Text(p.companyName, style: const TextStyle(fontWeight: FontWeight.w600)),
                                )).toList(),
                                onChanged: (val) {
                                  setState(() {
                                    _selectedPartnerId = val;
                                    _showRequests = false;
                                  });
                                },
                              ),
                            ),
                          ),
                          const SizedBox(height: 24),
                        ],

                        if (currentPartner != null) ...[
                          Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: (isDark ? Colors.blueAccent : Colors.blue).withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: (isDark ? Colors.blueAccent : Colors.blue).withValues(alpha: 0.3)),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(currentPartner.companyName, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.location_on, size: 14, color: Colors.grey),
                                    const SizedBox(width: 4),
                                    Text(currentPartner.region ?? '', style: const TextStyle(color: Colors.grey, fontSize: 13)),
                                  ],
                                ),
                                const Divider(height: 24, color: Colors.white12),
                                _buildDetailRow(Icons.person, currentPartner.contactName),
                                const SizedBox(height: 8),
                                _buildDetailRow(Icons.email, currentPartner.contactEmail),
                                const SizedBox(height: 8),
                                _buildDetailRow(Icons.phone, currentPartner.contactPhone),
                                if (currentPartner.coveredLocations != null && currentPartner.coveredLocations!.isNotEmpty) ...[
                                  const SizedBox(height: 12),
                                  const Text('Coverage:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                                  const SizedBox(height: 4),
                                  Wrap(
                                    spacing: 4,
                                    runSpacing: 4,
                                    children: currentPartner.coveredLocations!.map((loc) => 
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                        decoration: BoxDecoration(
                                          color: Colors.grey.withValues(alpha: 0.2),
                                          borderRadius: BorderRadius.circular(4),
                                        ),
                                        child: Text(loc, style: const TextStyle(fontSize: 10)),
                                      )
                                    ).toList(),
                                  ),
                                ],
                              ],
                            ),
                          ),
                          const SizedBox(height: 24),
                        ],

                        const Text('MENU', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                        const SizedBox(height: 12),
                        _buildSidebarItem(
                          title: 'Hub Inventory',
                          icon: Icons.inventory_2_rounded,
                          isSelected: !_showRequests,
                          isDark: isDark,
                          onTap: () => setState(() => _showRequests = false),
                        ),
                        const SizedBox(height: 8),
                        _buildSidebarItem(
                          title: 'Restock Requests',
                          icon: Icons.assignment_rounded,
                          isSelected: _showRequests,
                          isDark: isDark,
                          onTap: () => setState(() => _showRequests = true),
                        ),
                      ],
                    ),
                  );
                },
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, st) => const Text('Error loading hub details'),
              );

              Widget locationFilterMobile = GlassContainer(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                borderRadius: BorderRadius.circular(16),
                margin: const EdgeInsets.only(bottom: 16),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    if (isAllAccess) ...[
                      DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: _selectedPartnerId,
                          hint: const Text('Select Hub', style: TextStyle(color: Colors.white70)),
                          dropdownColor: const Color(0xFF1E293B),
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold),
                          icon: const Icon(Icons.arrow_drop_down, color: Colors.white70),
                          items: partnersAsync.value?.map((p) => DropdownMenuItem(
                            value: p.id,
                            child: Text(p.companyName, style: const TextStyle(fontWeight: FontWeight.w600)),
                          )).toList() ?? [],
                          onChanged: (val) {
                            setState(() {
                              _selectedPartnerId = val;
                              _showRequests = false;
                            });
                          },
                        ),
                      ),
                      const SizedBox(width: 8),
                    ],
                    _buildMobileFilterChip(
                      title: 'Hub Inventory',
                      icon: Icons.inventory_2_rounded,
                      isSelected: !_showRequests,
                      isDark: isDark,
                      onTap: () => setState(() => _showRequests = false),
                    ),
                    _buildMobileFilterChip(
                      title: 'Restock Requests',
                      icon: Icons.assignment_rounded,
                      isSelected: _showRequests,
                      isDark: isDark,
                      onTap: () => setState(() => _showRequests = true),
                    ),
                  ],
                ),
              );

              Widget mainContent = Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (!isDesktop) locationFilterMobile,
                  // Top Header & Search
                  GlassContainer(
                    padding: EdgeInsets.symmetric(horizontal: isMobile ? 16 : 24, vertical: 16),
                    borderRadius: BorderRadius.circular(24),
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(
                            onChanged: (val) => setState(() => _searchQuery = val),
                            style: const TextStyle(color: Colors.white, fontSize: 14),
                            decoration: InputDecoration(
                              hintText: isMobile ? 'Search...' : 'Search products by name or SKU...',
                              hintStyle: const TextStyle(color: Colors.white38),
                              prefixIcon: const Icon(Icons.search, color: Colors.white54),
                              border: InputBorder.none,
                              isDense: true,
                              contentPadding: const EdgeInsets.symmetric(vertical: 12),
                            ),
                          ),
                        ),
                        if (!_showRequests && _selectedPartnerId != null)
                          Container(
                            decoration: BoxDecoration(
                              gradient: const LinearGradient(
                                colors: [Color(0xFF10B981), Color(0xFF34D399)],
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                              ),
                              borderRadius: BorderRadius.circular(16),
                              boxShadow: [
                                BoxShadow(
                                  color: const Color(0xFF10B981).withValues(alpha: 0.3),
                                  blurRadius: 10,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: Material(
                              color: Colors.transparent,
                              child: InkWell(
                                borderRadius: BorderRadius.circular(16),
                                onTap: () => _showGlassRestockDialog(
                                  context,
                                  allProducts: allProducts,
                                  userPartnerId: _selectedPartnerId,
                                  isAllAccess: isAllAccess,
                                ),
                                child: Padding(
                                  padding: EdgeInsets.symmetric(
                                    horizontal: isMobile ? 16 : 24, 
                                    vertical: isMobile ? 12 : 16,
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(Icons.add_shopping_cart, color: Colors.white),
                                      if (!isMobile) ...[
                                        const SizedBox(width: 8),
                                        const Text(
                                          'Request Restock',
                                          style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  
                  // Added Stats Cards
                  if (!_showRequests && _selectedPartnerId != null) ...[
                    inventoryState.when(
                      data: (items) {
                        final partnerItems = items.where((i) => i.partnerId == _selectedPartnerId).toList();
                        final totalStock = partnerItems.fold<int>(0, (sum, item) => sum + item.stockQuantity);
                        final totalSales = partnerItems.fold<int>(0, (sum, item) => sum + item.salesCount);
                        final availableProducts = partnerItems.where((item) => item.stockQuantity > 0).length;

                        return Column(
                          children: [
                            if (isMobile)
                              Column(
                                children: [
                                  Row(
                                    children: [
                                      _buildStatCard(
                                        title: 'TOTAL STOCK',
                                        value: totalStock.toString(),
                                        icon: Icons.inventory_2,
                                        color: const Color(0xFF3B82F6),
                                      ),
                                      const SizedBox(width: 12),
                                      _buildStatCard(
                                        title: 'TOTAL SALES',
                                        value: totalSales.toString(),
                                        icon: Icons.sell_rounded,
                                        color: const Color(0xFF10B981),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 12),
                                  Row(
                                    children: [
                                      _buildStatCard(
                                        title: 'AVAILABLE PRODUCTS',
                                        value: availableProducts.toString(),
                                        icon: Icons.check_circle_outline,
                                        color: const Color(0xFF8B5CF6),
                                      ),
                                      const SizedBox(width: 12),
                                      const Spacer(),
                                    ],
                                  ),
                                ],
                              )
                            else
                              Row(
                                children: [
                                  _buildStatCard(
                                    title: 'TOTAL STOCK',
                                    value: totalStock.toString(),
                                    icon: Icons.inventory_2,
                                    color: const Color(0xFF3B82F6),
                                  ),
                                  const SizedBox(width: 12),
                                  _buildStatCard(
                                    title: 'TOTAL SALES',
                                    value: totalSales.toString(),
                                    icon: Icons.sell_rounded,
                                    color: const Color(0xFF10B981),
                                  ),
                                  const SizedBox(width: 12),
                                  _buildStatCard(
                                    title: 'AVAILABLE PRODUCTS',
                                    value: availableProducts.toString(),
                                    icon: Icons.check_circle_outline,
                                    color: const Color(0xFF8B5CF6),
                                  ),
                                ],
                              ),
                            const SizedBox(height: 16),
                            
                            // Visual Gallery of Available Products
                            if (availableProducts > 0)
                              GlassContainer(
                                padding: const EdgeInsets.all(16),
                                borderRadius: BorderRadius.circular(16),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'PRODUCT GALLERY',
                                      style: TextStyle(
                                        color: Colors.white60, 
                                        fontSize: 11, 
                                        fontWeight: FontWeight.w600,
                                        letterSpacing: 1,
                                      ),
                                    ),
                                    const SizedBox(height: 12),
                                    SizedBox(
                                      height: 180, // Increased height to accommodate larger image and text
                                      child: ListView.separated(
                                        scrollDirection: Axis.horizontal,
                                        itemCount: partnerItems.where((i) => i.stockQuantity > 0).length,
                                        separatorBuilder: (context, index) => const SizedBox(width: 20),
                                        itemBuilder: (context, index) {
                                          final item = partnerItems.where((i) => i.stockQuantity > 0).toList()[index];
                                          final hasImage = item.imageUrl != null && item.imageUrl!.isNotEmpty;
                                          
                                          return SizedBox(
                                            width: 110, // Increased width
                                            child: Column(
                                              mainAxisSize: MainAxisSize.min,
                                              children: [
                                                Container(
                                                  width: 100, // Larger image size
                                                  height: 100, // Larger image size
                                                  decoration: BoxDecoration(
                                                    color: Colors.white.withValues(alpha: 0.1),
                                                    borderRadius: BorderRadius.circular(16),
                                                    border: Border.all(color: Colors.white.withValues(alpha: 0.2)),
                                                  ),
                                                  child: ClipRRect(
                                                    borderRadius: BorderRadius.circular(16),
                                                    child: hasImage 
                                                      ? Image.network(
                                                          item.imageUrl!, 
                                                          fit: BoxFit.cover,
                                                          errorBuilder: (context, error, stackTrace) => const Icon(Icons.inventory_2, color: Colors.white54, size: 40),
                                                        )
                                                      : const Icon(Icons.inventory_2, color: Colors.white54, size: 40),
                                                  ),
                                                ),
                                                const SizedBox(height: 12),
                                                Text(
                                                  item.productName,
                                                  textAlign: TextAlign.center,
                                                  maxLines: 2,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: TextStyle(
                                                    color: Colors.white,
                                                    fontSize: isMobile ? 11 : 12,
                                                    fontWeight: FontWeight.w600,
                                                    height: 1.2,
                                                  ),
                                                ),
                                                const SizedBox(height: 6),
                                                Text(
                                                  'Qty: ${item.stockQuantity}',
                                                  style: TextStyle(
                                                    color: const Color(0xFF34D399),
                                                    fontSize: isMobile ? 11 : 12,
                                                    fontWeight: FontWeight.bold,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          );
                                        },
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            const SizedBox(height: 16),
                          ],
                        );
                      },
                      loading: () => const SizedBox.shrink(),
                      error: (e, st) => const SizedBox.shrink(),
                    ),
                  ],

                  if (_showRequests)
                    Expanded(
                      child: GlassContainer(
                        padding: const EdgeInsets.all(0),
                        borderRadius: BorderRadius.circular(24),
                        child: requestsAsync.when(
                          data: (requests) {
                            if (requests.isEmpty) {
                              return const Center(
                                child: Text('No restock requests found.', style: TextStyle(fontSize: 18, color: Colors.white)),
                              );
                            }
                            if (isMobile) {
                              return ListView.separated(
                                padding: const EdgeInsets.all(16),
                                itemCount: requests.length,
                                separatorBuilder: (context, index) => const SizedBox(height: 12),
                                itemBuilder: (context, index) {
                                  final req = requests[index];
                                  Color statusColor = Colors.orange;
                                  if (req.status == 'APPROVED') statusColor = Colors.green;
                                  else if (req.status == 'REJECTED') statusColor = Colors.redAccent;

                                  return Container(
                                    padding: const EdgeInsets.all(16),
                                    decoration: BoxDecoration(
                                      color: isDark ? Colors.white.withValues(alpha: 0.05) : Colors.black.withValues(alpha: 0.02),
                                      borderRadius: BorderRadius.circular(16),
                                    ),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Expanded(
                                              child: Text(
                                                req.productName,
                                                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16, color: Colors.white),
                                              ),
                                            ),
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                              decoration: BoxDecoration(
                                                color: statusColor.withValues(alpha: 0.2),
                                                borderRadius: BorderRadius.circular(8),
                                              ),
                                              child: Text(req.status, style: TextStyle(color: statusColor, fontWeight: FontWeight.bold, fontSize: 12)),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 12),
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text('Qty: ${req.quantity}', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                                            Text(DateFormat('MMM d, yyyy HH:mm').format(req.createdAt), style: const TextStyle(fontSize: 12, color: Colors.white54)),
                                          ],
                                        ),
                                      ],
                                    ),
                                  );
                                },
                              );
                            }

                            return ClipRRect(
                              borderRadius: BorderRadius.circular(24),
                              child: SingleChildScrollView(
                                child: SingleChildScrollView(
                                  scrollDirection: Axis.horizontal,
                                  child: DataTable(
                                    headingRowColor: MaterialStateProperty.all(isDark ? Colors.white.withValues(alpha: 0.05) : Colors.black.withValues(alpha: 0.02)),
                                    columns: const [
                                      DataColumn(label: Text('Date', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white))),
                                      DataColumn(label: Text('Product', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white))),
                                      DataColumn(label: Text('Quantity', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white))),
                                      DataColumn(label: Text('Status', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white))),
                                    ],
                                    rows: requests.map((req) {
                                      Color statusColor = Colors.orange;
                                      if (req.status == 'APPROVED') statusColor = Colors.green;
                                      else if (req.status == 'REJECTED') statusColor = Colors.redAccent;

                                      return DataRow(
                                        cells: [
                                          DataCell(Text(DateFormat('MMM d, yyyy HH:mm').format(req.createdAt), style: const TextStyle(color: Colors.white70))),
                                          DataCell(Text(req.productName, style: const TextStyle(fontWeight: FontWeight.w600, color: Colors.white))),
                                          DataCell(Text(req.quantity.toString(), style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white))),
                                          DataCell(
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                              decoration: BoxDecoration(
                                                color: statusColor.withValues(alpha: 0.2),
                                                borderRadius: BorderRadius.circular(8),
                                              ),
                                              child: Text(req.status, style: TextStyle(color: statusColor, fontWeight: FontWeight.bold, fontSize: 12)),
                                            ),
                                          ),
                                        ],
                                      );
                                    }).toList(),
                                  ),
                                ),
                              ),
                            );
                          },
                          loading: () => const Center(child: CircularProgressIndicator()),
                          error: (e, st) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.white))),
                        ),
                      ),
                    )
                  else
                    Expanded(
                      child: inventoryState.when(
                        data: (inventoryItems) {
                          if (_selectedPartnerId == null && isAllAccess) {
                            return const Center(
                              child: Text('Please select a Hub from the dropdown above to view its inventory.', style: TextStyle(fontSize: 16, color: Colors.white70)),
                            );
                          }

                          List<PartnerInventoryItem> displayItems = inventoryItems
                              .where((i) => i.partnerId == _selectedPartnerId)
                              .map((inv) {
                            final pList = (allProducts ?? []).where((p) => p.id == inv.productId).toList();
                            final p = pList.isNotEmpty ? pList.first : Product(id: inv.productId, name: 'Unknown Product', salePrice: 0.0);
                            return PartnerInventoryItem(
                              id: inv.id,
                              productId: p.id,
                              productName: p.name,
                              productSku: p.sku,
                              category: p.category,
                              salePrice: p.salePrice,
                              imageUrl: inv.imageUrl ?? p.imageUrl,
                              partnerId: _selectedPartnerId,
                              partnerName: inv.partnerName,
                              partnerRegion: inv.partnerRegion,
                              stockQuantity: inv.stockQuantity,
                              warehouseStock: p.stockQuantity,
                              salesCount: inv.salesCount,
                            );
                          }).toList();

                          // Apply search
                          if (_searchQuery.isNotEmpty) {
                            final q = _searchQuery.toLowerCase();
                            displayItems = displayItems.where((i) => 
                                i.productName.toLowerCase().contains(q) || 
                                (i.productSku?.toLowerCase().contains(q) ?? false)).toList();
                          }

                          if (displayItems.isEmpty) {
                            return const Center(
                              child: Text('No products found.', style: TextStyle(fontSize: 18, color: Colors.white)),
                            );
                          }

                          return RefreshIndicator(
                            color: const Color(0xFF10B981),
                            onRefresh: () async {
                              await ref.read(partnerWarehouseProvider.notifier).refresh();
                              ref.invalidate(productsProvider);
                            },
                            child: GridView.builder(
                              padding: const EdgeInsets.fromLTRB(0, 4, 0, 20),
                              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                                crossAxisCount: isDesktop ? 3 : (isTablet ? 2 : 1),
                                childAspectRatio: isDesktop ? 1.2 : (isTablet ? 1.3 : 1.6),
                                crossAxisSpacing: 16,
                                mainAxisSpacing: 16,
                              ),
                              itemCount: displayItems.length,
                              itemBuilder: (context, index) {
                                final item = displayItems[index];
                                final product = allProducts?.firstWhere(
                                  (p) => p.id == item.productId, 
                                  orElse: () => Product(id: '', name: item.productName)
                                ) ?? Product(id: '', name: item.productName);

                                final inventoryModel = PartnerInventory(
                                  id: item.id,
                                  logisticsPartnerId: item.partnerId ?? '',
                                  productId: item.productId,
                                  stockQuantity: item.stockQuantity,
                                  salesCount: item.salesCount,
                                );

                                return PartnerItemCard(
                                  inventory: inventoryModel,
                                  product: product,
                                  isDark: isDark,
                                  isMobile: isMobile,
                                  onRestockTap: () => _showGlassRestockDialog(
                                    context,
                                    item: item,
                                    allProducts: allProducts,
                                    userPartnerId: _selectedPartnerId,
                                    isAllAccess: isAllAccess,
                                  ),
                                );
                              },
                            ),
                          );
                        },
                        loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF10B981))),
                        error: (e, st) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.white))),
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
                      child: sidebarContent,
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
}
