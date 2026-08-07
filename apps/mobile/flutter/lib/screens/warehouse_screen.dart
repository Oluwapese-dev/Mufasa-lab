import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/inventory_provider.dart';
import '../providers/theme_provider.dart';
import '../models/product.dart';
import '../models/logistics_partner.dart';
import '../models/partner_inventory.dart';
import '../widgets/stock_transfer_modal.dart';
import '../widgets/stock_recall_modal.dart';
import '../widgets/stock_adjustment_modal.dart';
import '../widgets/product_management_modal.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/app_background.dart';
import '../models/inventory_movement.dart';
import 'package:intl/intl.dart';
import '../providers/admin_stock_requests_provider.dart';

class WarehouseScreen extends ConsumerStatefulWidget {
  const WarehouseScreen({super.key});

  @override
  ConsumerState<WarehouseScreen> createState() => _WarehouseScreenState();
}

class _WarehouseScreenState extends ConsumerState<WarehouseScreen> {
  String? _selectedPartnerId;
  String _searchQuery = '';
  bool _showHistory = false;
  bool _showRequests = false;

  @override
  Widget build(BuildContext context) {
    final productsAsync = ref.watch(productsProvider);
    final partnersAsync = ref.watch(logisticsPartnersProvider);
    final partnerInvAsync = ref.watch(partnerInventoriesProvider);
    final movementsAsync = ref.watch(inventoryMovementsProvider);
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
              final isTablet =
                  constraints.maxWidth >= 600 && constraints.maxWidth < 900;
              final isMobile = constraints.maxWidth < 600;

              Widget locationFilter = GlassContainer(
                padding: const EdgeInsets.all(20),
                borderRadius: BorderRadius.circular(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          Icons.inventory_2_rounded,
                          color:
                              isDark ? Colors.blueAccent : Colors.blue.shade700,
                          size: 28,
                        ),
                        const SizedBox(width: 12),
                        Text(
                          'Locations',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    _buildSidebarItem(
                      title: 'Internal Hub',
                      icon: Icons.home_work_rounded,
                      isSelected: _selectedPartnerId == null && !_showHistory,
                      isDark: isDark,
                      onTap:
                          () => setState(() {
                            _selectedPartnerId = null;
                            _showHistory = false;
                            _showRequests = false;
                          }),
                    ),
                    const SizedBox(height: 8),
                    _buildSidebarItem(
                      title: 'Audit & History Log',
                      icon: Icons.history_rounded,
                      isSelected: _showHistory,
                      isDark: isDark,
                      onTap:
                          () => setState(() {
                            _showHistory = true;
                            _showRequests = false;
                            _selectedPartnerId = null;
                          }),
                    ),
                    const SizedBox(height: 8),
                    _buildSidebarItem(
                      title: 'Partner Requests',
                      icon: Icons.assignment_rounded,
                      isSelected: _showRequests,
                      isDark: isDark,
                      onTap:
                          () => setState(() {
                            _showRequests = true;
                            _showHistory = false;
                            _selectedPartnerId = null;
                          }),
                    ),
                    const SizedBox(height: 24),
                    Text(
                      'LOGISTICS PARTNERS',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Expanded(
                      child: partnersAsync.when(
                        data:
                            (partners) => ListView.separated(
                              itemCount: partners.length,
                              separatorBuilder:
                                  (c, i) => const SizedBox(height: 8),
                              itemBuilder: (context, index) {
                                final p = partners[index];
                                return _buildSidebarItem(
                                  title: p.companyName,
                                  icon: Icons.local_shipping_rounded,
                                  isSelected:
                                      _selectedPartnerId == p.id &&
                                      !_showHistory,
                                  isDark: isDark,
                                  onTap:
                                      () => setState(() {
                                        _selectedPartnerId = p.id;
                                        _showHistory = false;
                                        _showRequests = false;
                                      }),
                                );
                              },
                            ),
                        loading:
                            () => const Center(
                              child: CircularProgressIndicator(),
                            ),
                        error: (e, st) => Center(child: Text('Error: $e')),
                      ),
                    ),
                  ],
                ),
              );

              Widget locationFilterMobile = GlassContainer(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 12,
                ),
                borderRadius: BorderRadius.circular(16),
                margin: const EdgeInsets.only(bottom: 16),
                child: partnersAsync.when(
                  data:
                      (partners) => Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          _buildMobileFilterChip(
                            title: 'Internal Hub',
                            icon: Icons.home_work_rounded,
                            isSelected:
                                _selectedPartnerId == null && !_showHistory,
                            isDark: isDark,
                            onTap:
                                () => setState(() {
                                  _selectedPartnerId = null;
                                  _showHistory = false;
                                  _showRequests = false;
                                }),
                          ),
                          _buildMobileFilterChip(
                            title: 'History Log',
                            icon: Icons.history_rounded,
                            isSelected: _showHistory,
                            isDark: isDark,
                            onTap:
                                () => setState(() {
                                  _showHistory = true;
                                  _showRequests = false;
                                  _selectedPartnerId = null;
                                }),
                          ),
                          _buildMobileFilterChip(
                            title: 'Partner Requests',
                            icon: Icons.assignment_rounded,
                            isSelected: _showRequests,
                            isDark: isDark,
                            onTap:
                                () => setState(() {
                                  _showRequests = true;
                                  _showHistory = false;
                                  _selectedPartnerId = null;
                                }),
                          ),
                          ...partners
                              .map(
                                (p) => _buildMobileFilterChip(
                                  title: p.companyName,
                                  icon: Icons.local_shipping_rounded,
                                  isSelected:
                                      _selectedPartnerId == p.id &&
                                      !_showHistory,
                                  isDark: isDark,
                                  onTap:
                                      () => setState(() {
                                        _selectedPartnerId = p.id;
                                        _showHistory = false;
                                        _showRequests = false;
                                      }),
                                ),
                              )
                              .toList(),
                        ],
                      ),
                  loading:
                      () => const Center(child: CircularProgressIndicator()),
                  error: (e, st) => const Text('Error loading locations'),
                ),
              );

              Widget mainContent = Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (!isDesktop) locationFilterMobile,
                  // Top Header & Search
                  GlassContainer(
                    padding: EdgeInsets.symmetric(
                      horizontal: isMobile ? 16 : 24,
                      vertical: 16,
                    ),
                    borderRadius: BorderRadius.circular(24),
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(
                            onChanged:
                                (val) => setState(() => _searchQuery = val),

                            decoration: InputDecoration(
                              hintText:
                                  isMobile
                                      ? 'Search...'
                                      : 'Search products by name or SKU...',
                              hintStyle: TextStyle(),
                              prefixIcon: Icon(Icons.search),
                              border: InputBorder.none,
                              isDense: true,
                              contentPadding: const EdgeInsets.symmetric(
                                vertical: 12,
                              ),
                            ),
                          ),
                        ),
                        if (_selectedPartnerId == null)
                          Container(
                            decoration: BoxDecoration(
                              gradient: const LinearGradient(
                                colors: [
                                  Colors.blueAccent,
                                  Colors.lightBlueAccent,
                                ],
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                              ),
                              borderRadius: BorderRadius.circular(16),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.blueAccent.withOpacity(0.3),
                                  blurRadius: 10,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: Material(
                              color: Colors.transparent,
                              child: InkWell(
                                borderRadius: BorderRadius.circular(16),
                                onTap: () {
                                  showDialog(
                                    context: context,
                                    builder:
                                        (context) =>
                                            const ProductManagementModal(),
                                  );
                                },
                                child: Padding(
                                  padding: EdgeInsets.symmetric(
                                    horizontal: isMobile ? 16 : 24,
                                    vertical: isMobile ? 12 : 16,
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(Icons.add_rounded),
                                      if (!isMobile) ...[
                                        const SizedBox(width: 8),
                                        const Text(
                                          'Add Product',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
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

                  // Main Area (History or Grid)
                  if (_showHistory)
                    Expanded(
                      child: GlassContainer(
                        padding: const EdgeInsets.all(0),
                        borderRadius: BorderRadius.circular(24),
                        child: movementsAsync.when(
                          data: (movements) {
                            if (movements.isEmpty) {
                              return Center(
                                child: Text(
                                  'No history found.',
                                  style: TextStyle(fontSize: 18),
                                ),
                              );
                            }
                            if (isMobile) {
                              return ListView.separated(
                                padding: const EdgeInsets.all(16),
                                itemCount: movements.length,
                                separatorBuilder:
                                    (context, index) =>
                                        const SizedBox(height: 12),
                                itemBuilder: (context, index) {
                                  final m = movements[index];
                                  Color typeColor = Colors.grey;
                                  if (m.type == 'IN')
                                    typeColor = Colors.green;
                                  else if (m.type == 'OUT')
                                    typeColor = Colors.orange;
                                  else if (m.type == 'TRANSFER')
                                    typeColor = Colors.blueAccent;
                                  else if (m.type == 'CREATE')
                                    typeColor = Colors.purple;
                                  else if (m.type == 'EDIT')
                                    typeColor = Colors.teal;
                                  else if (m.type == 'ARCHIVE')
                                    typeColor = Colors.redAccent;

                                  String locationName = m.location ?? 'N/A';
                                  if (m.location != 'HUB' &&
                                      m.location != null) {
                                    partnersAsync.whenData((partners) {
                                      final p = partners.firstWhere(
                                        (p) => p.id == m.location,
                                        orElse:
                                            () => LogisticsPartner(
                                              id: '',
                                              companyName: m.location!,
                                              contactName: '',
                                              contactEmail: '',
                                              contactPhone: '',
                                            ),
                                      );
                                      if (p.id.isNotEmpty)
                                        locationName = p.companyName;
                                    });
                                  }

                                  return Container(
                                    padding: const EdgeInsets.all(16),
                                    decoration: BoxDecoration(
                                      color:
                                          isDark
                                              ? Colors.white.withValues(
                                                alpha: 0.05,
                                              )
                                              : Colors.black.withValues(
                                                alpha: 0.02,
                                              ),
                                      borderRadius: BorderRadius.circular(16),
                                    ),
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Expanded(
                                              child: Text(
                                                m.productName,
                                                style: TextStyle(
                                                  fontWeight: FontWeight.w600,
                                                  fontSize: 16,
                                                ),
                                              ),
                                            ),
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                    horizontal: 8,
                                                    vertical: 4,
                                                  ),
                                              decoration: BoxDecoration(
                                                color: typeColor.withValues(
                                                  alpha: 0.2,
                                                ),
                                                borderRadius:
                                                    BorderRadius.circular(8),
                                              ),
                                              child: Text(
                                                m.type,
                                                style: TextStyle(
                                                  color: typeColor,
                                                  fontWeight: FontWeight.bold,
                                                  fontSize: 12,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 12),
                                        Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text(
                                              'Qty: ${m.quantity}',
                                              style: TextStyle(
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                            Text(
                                              DateFormat(
                                                'MMM d, yyyy HH:mm',
                                              ).format(m.createdAt),
                                              style: TextStyle(fontSize: 12),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 8),
                                        Row(
                                          children: [
                                            const Icon(
                                              Icons.location_on_rounded,
                                              size: 14,
                                              color: Colors.grey,
                                            ),
                                            const SizedBox(width: 4),
                                            Text(
                                              locationName,
                                              style: TextStyle(fontSize: 12),
                                            ),
                                            if (m.reference != null &&
                                                m.reference!.isNotEmpty) ...[
                                              const SizedBox(width: 12),
                                              const Icon(
                                                Icons.receipt_long_rounded,
                                                size: 14,
                                                color: Colors.grey,
                                              ),
                                              const SizedBox(width: 4),
                                              Expanded(
                                                child: Text(
                                                  m.reference!,
                                                  style: TextStyle(
                                                    fontSize: 12,
                                                  ),
                                                  overflow:
                                                      TextOverflow.ellipsis,
                                                ),
                                              ),
                                            ],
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
                                    headingRowColor: MaterialStateProperty.all(
                                      isDark
                                          ? Colors.white.withValues(alpha: 0.05)
                                          : Colors.black.withValues(
                                            alpha: 0.02,
                                          ),
                                    ),
                                    columns: [
                                      DataColumn(
                                        label: Text(
                                          'Date',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      DataColumn(
                                        label: Text(
                                          'Product',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      DataColumn(
                                        label: Text(
                                          'Type',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      DataColumn(
                                        label: Text(
                                          'Quantity',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      DataColumn(
                                        label: Text(
                                          'Location/Ref',
                                          style: TextStyle(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                    ],
                                    rows:
                                        movements.map((m) {
                                          Color typeColor = Colors.grey;
                                          if (m.type == 'IN')
                                            typeColor = Colors.green;
                                          else if (m.type == 'OUT')
                                            typeColor = Colors.orange;
                                          else if (m.type == 'TRANSFER')
                                            typeColor = Colors.blueAccent;
                                          else if (m.type == 'CREATE')
                                            typeColor = Colors.purple;
                                          else if (m.type == 'EDIT')
                                            typeColor = Colors.teal;
                                          else if (m.type == 'ARCHIVE')
                                            typeColor = Colors.redAccent;

                                          String locationName =
                                              m.location ?? 'N/A';
                                          if (m.location != 'HUB' &&
                                              m.location != null) {
                                            partnersAsync.whenData((partners) {
                                              final p = partners.firstWhere(
                                                (p) => p.id == m.location,
                                                orElse:
                                                    () => LogisticsPartner(
                                                      id: '',
                                                      companyName: m.location!,
                                                      contactName: '',
                                                      contactEmail: '',
                                                      contactPhone: '',
                                                    ),
                                              );
                                              if (p.id.isNotEmpty)
                                                locationName = p.companyName;
                                            });
                                          }

                                          return DataRow(
                                            cells: [
                                              DataCell(
                                                Text(
                                                  DateFormat(
                                                    'MMM d, yyyy HH:mm',
                                                  ).format(m.createdAt),
                                                ),
                                              ),
                                              DataCell(
                                                Text(
                                                  m.productName,
                                                  style: TextStyle(
                                                    fontWeight: FontWeight.w600,
                                                  ),
                                                ),
                                              ),
                                              DataCell(
                                                Container(
                                                  padding:
                                                      const EdgeInsets.symmetric(
                                                        horizontal: 8,
                                                        vertical: 4,
                                                      ),
                                                  decoration: BoxDecoration(
                                                    color: typeColor.withValues(
                                                      alpha: 0.2,
                                                    ),
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                          8,
                                                        ),
                                                  ),
                                                  child: Text(
                                                    m.type,
                                                    style: TextStyle(
                                                      color: typeColor,
                                                      fontWeight:
                                                          FontWeight.bold,
                                                      fontSize: 12,
                                                    ),
                                                  ),
                                                ),
                                              ),
                                              DataCell(
                                                Text(
                                                  m.quantity.toString(),
                                                  style: TextStyle(
                                                    fontWeight: FontWeight.bold,
                                                  ),
                                                ),
                                              ),
                                              DataCell(
                                                Column(
                                                  crossAxisAlignment:
                                                      CrossAxisAlignment.start,
                                                  mainAxisAlignment:
                                                      MainAxisAlignment.center,
                                                  children: [
                                                    Text(
                                                      locationName,
                                                      style: TextStyle(
                                                        fontSize: 13,
                                                      ),
                                                    ),
                                                    if (m.reference != null &&
                                                        m.reference!.isNotEmpty)
                                                      Text(
                                                        m.reference!,
                                                        style: TextStyle(
                                                          fontSize: 11,
                                                        ),
                                                      ),
                                                  ],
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
                          loading:
                              () => const Center(
                                child: CircularProgressIndicator(),
                              ),
                          error: (e, st) => Center(child: Text('Error: $e')),
                        ),
                      ),
                    )
                  else if (_showRequests)
                    Expanded(
                      child: ref
                          .watch(adminStockRequestsProvider)
                          .when(
                            data: (requests) {
                              if (requests.isEmpty) {
                                return Center(
                                  child: Text(
                                    'No stock requests found.',
                                    style: TextStyle(fontSize: 18),
                                  ),
                                );
                              }
                              return RefreshIndicator(
                                onRefresh:
                                    () async =>
                                        ref.refresh(adminStockRequestsProvider),
                                child: ListView.separated(
                                  padding: const EdgeInsets.all(16),
                                  itemCount: requests.length,
                                  separatorBuilder:
                                      (c, i) => const SizedBox(height: 12),
                                  itemBuilder: (context, index) {
                                    final req = requests[index];
                                    Color statusColor = Colors.orange;
                                    if (req.status == 'APPROVED')
                                      statusColor = Colors.green;
                                    else if (req.status == 'REJECTED')
                                      statusColor = Colors.red;

                                    return GlassContainer(
                                      padding: const EdgeInsets.all(16),
                                      borderRadius: BorderRadius.circular(16),
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            mainAxisAlignment:
                                                MainAxisAlignment.spaceBetween,
                                            children: [
                                              Text(
                                                req.partnerName,
                                                style: TextStyle(
                                                  fontWeight: FontWeight.bold,
                                                  fontSize: 16,
                                                ),
                                              ),
                                              Container(
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                      horizontal: 8,
                                                      vertical: 4,
                                                    ),
                                                decoration: BoxDecoration(
                                                  color: statusColor
                                                      .withOpacity(0.2),
                                                  borderRadius:
                                                      BorderRadius.circular(8),
                                                ),
                                                child: Text(
                                                  req.status,
                                                  style: TextStyle(
                                                    color: statusColor,
                                                    fontWeight: FontWeight.bold,
                                                    fontSize: 12,
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                          const SizedBox(height: 8),
                                          Text(
                                            'Product: ${req.productName}',
                                            style: TextStyle(fontSize: 14),
                                          ),
                                          Text(
                                            'Quantity: ${req.quantity}',
                                            style: TextStyle(
                                              fontSize: 14,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                          Text(
                                            'Requested: ${DateFormat.yMMMd().add_jm().format(req.createdAt)}',
                                            style: TextStyle(fontSize: 12),
                                          ),
                                          if (req.status == 'PENDING') ...[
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
                                                            adminStockRequestActionProvider
                                                                .notifier,
                                                          )
                                                          .updateRequestStatus(
                                                            req.id,
                                                            'REJECTED',
                                                          );
                                                      if (context.mounted)
                                                        ScaffoldMessenger.of(
                                                          context,
                                                        ).showSnackBar(
                                                          const SnackBar(
                                                            content: Text(
                                                              'Request Rejected',
                                                            ),
                                                            backgroundColor:
                                                                Colors.red,
                                                          ),
                                                        );
                                                    } catch (e) {
                                                      if (context.mounted)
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
                                                            adminStockRequestActionProvider
                                                                .notifier,
                                                          )
                                                          .updateRequestStatus(
                                                            req.id,
                                                            'APPROVED',
                                                            partnerId:
                                                                req.partnerId,
                                                            productId:
                                                                req.productId,
                                                            quantity:
                                                                req.quantity,
                                                          );
                                                      if (context.mounted)
                                                        ScaffoldMessenger.of(
                                                          context,
                                                        ).showSnackBar(
                                                          const SnackBar(
                                                            content: Text(
                                                              'Request Approved! Stock transferred.',
                                                            ),
                                                            backgroundColor:
                                                                Colors.green,
                                                          ),
                                                        );
                                                    } catch (e) {
                                                      if (context.mounted)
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
                                                  },
                                                  style:
                                                      ElevatedButton.styleFrom(
                                                        backgroundColor:
                                                            Colors.green,
                                                      ),
                                                  child: const Text(
                                                    'Approve & Transfer',
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ],
                                        ],
                                      ),
                                    );
                                  },
                                ),
                              );
                            },
                            loading:
                                () => const Center(
                                  child: CircularProgressIndicator(),
                                ),
                            error: (e, st) => Center(child: Text('Error: $e')),
                          ),
                    )
                  else
                    Expanded(
                      child: productsAsync.when(
                        data: (products) {
                          return partnerInvAsync.when(
                            data: (partnerInventories) {
                              List<dynamic> displayItems = [];
                              if (_selectedPartnerId == null) {
                                displayItems = products;
                              } else {
                                displayItems =
                                    partnerInventories
                                        .where(
                                          (pi) =>
                                              pi.logisticsPartnerId ==
                                              _selectedPartnerId,
                                        )
                                        .toList();
                              }

                              // Apply Search
                              if (_searchQuery.isNotEmpty) {
                                displayItems =
                                    displayItems.where((item) {
                                      if (item is Product) {
                                        return item.name.toLowerCase().contains(
                                              _searchQuery.toLowerCase(),
                                            ) ||
                                            (item.sku?.toLowerCase().contains(
                                                  _searchQuery.toLowerCase(),
                                                ) ??
                                                false);
                                      } else if (item is PartnerInventory) {
                                        final p = products.firstWhere(
                                          (prod) => prod.id == item.productId,
                                          orElse:
                                              () => Product(id: '', name: ''),
                                        );
                                        return p.name.toLowerCase().contains(
                                              _searchQuery.toLowerCase(),
                                            ) ||
                                            (p.sku?.toLowerCase().contains(
                                                  _searchQuery.toLowerCase(),
                                                ) ??
                                                false);
                                      }
                                      return false;
                                    }).toList();
                              }

                              if (displayItems.isEmpty) {
                                return Center(
                                  child: Text(
                                    'No products found.',
                                    style: TextStyle(fontSize: 18),
                                  ),
                                );
                              }

                              return GridView.builder(
                                gridDelegate:
                                    SliverGridDelegateWithFixedCrossAxisCount(
                                      crossAxisCount:
                                          isDesktop ? 3 : (isTablet ? 2 : 1),
                                      childAspectRatio:
                                          isDesktop
                                              ? 1.2
                                              : (isTablet ? 1.3 : 1.6),
                                      crossAxisSpacing: 16,
                                      mainAxisSpacing: 16,
                                    ),
                                itemCount: displayItems.length,
                                itemBuilder: (context, index) {
                                  final item = displayItems[index];
                                  if (item is Product) {
                                    return _HubItemCard(
                                      product: item,
                                      isDark: isDark,
                                      isMobile: isMobile,
                                    );
                                  } else if (item is PartnerInventory) {
                                    final product = products.firstWhere(
                                      (p) => p.id == item.productId,
                                      orElse:
                                          () =>
                                              Product(id: '', name: 'Unknown'),
                                    );
                                    return _PartnerItemCard(
                                      inventory: item,
                                      product: product,
                                      isDark: isDark,
                                      isMobile: isMobile,
                                    );
                                  }
                                  return const SizedBox();
                                },
                              );
                            },
                            loading:
                                () => const Center(
                                  child: CircularProgressIndicator(),
                                ),
                            error: (e, st) => Center(child: Text('Error: $e')),
                          );
                        },
                        loading:
                            () => const Center(
                              child: CircularProgressIndicator(),
                            ),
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
            color:
                isSelected
                    ? (isDark
                        ? Colors.blueAccent.withOpacity(0.2)
                        : Colors.blue.withOpacity(0.1))
                    : Colors.transparent,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color:
                  isSelected
                      ? (isDark
                          ? Colors.blueAccent.withOpacity(0.5)
                          : Colors.blue.withOpacity(0.3))
                      : Colors.transparent,
            ),
          ),
          child: Row(
            children: [
              Icon(
                icon,
                color:
                    isSelected
                        ? (isDark ? Colors.blueAccent : Colors.blue.shade700)
                        : (isDark ? Colors.white54 : Colors.black54),
                size: 20,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    color:
                        isSelected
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
            color:
                isSelected
                    ? (isDark
                        ? Colors.blueAccent.withOpacity(0.2)
                        : Colors.blue.withOpacity(0.1))
                    : Colors.transparent,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color:
                  isSelected
                      ? (isDark
                          ? Colors.blueAccent.withOpacity(0.5)
                          : Colors.blue.withOpacity(0.3))
                      : (isDark
                          ? Colors.white.withOpacity(0.1)
                          : Colors.black.withOpacity(0.05)),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                color:
                    isSelected
                        ? (isDark ? Colors.blueAccent : Colors.blue.shade700)
                        : (isDark ? Colors.white54 : Colors.black54),
                size: 16,
              ),
              const SizedBox(width: 6),
              Text(
                title,
                style: TextStyle(
                  color:
                      isSelected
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
}

class _HubItemCard extends ConsumerStatefulWidget {
  final Product product;
  final bool isDark;
  final bool isMobile;

  const _HubItemCard({
    required this.product,
    required this.isDark,
    required this.isMobile,
  });

  @override
  ConsumerState<_HubItemCard> createState() => _HubItemCardState();
}

class _HubItemCardState extends ConsumerState<_HubItemCard> {
  bool _isHovered = false;

  void _showDeleteDialog(BuildContext context) {
    showDialog(
      context: context,
      builder:
          (context) => Dialog(
            backgroundColor: Colors.transparent,
            child: GlassContainer(
              padding: const EdgeInsets.all(24),
              borderRadius: BorderRadius.circular(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.warning_rounded,
                    color: Colors.redAccent,
                    size: 48,
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Archive Product?',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: widget.isDark ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Are you sure you want to archive "${widget.product.name}"? It will no longer appear in your active inventory.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: widget.isDark ? Colors.white70 : Colors.black54,
                    ),
                  ),
                  const SizedBox(height: 24),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      TextButton(
                        onPressed: () => Navigator.of(context).pop(),
                        child: Text(
                          'Cancel',
                          style: TextStyle(
                            color:
                                widget.isDark ? Colors.white54 : Colors.black54,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.redAccent,
                          foregroundColor: Colors.white,
                        ),
                        onPressed: () {
                          ref
                              .read(warehouseActionsProvider.notifier)
                              .archiveProduct(widget.product.id);
                          Navigator.of(context).pop();
                        },
                        child: const Text('Archive'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
    );
  }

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
          padding: EdgeInsets.all(widget.isMobile ? 16.0 : 20.0),
          borderRadius: BorderRadius.circular(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color:
                          isLowStock
                              ? Colors.redAccent.withOpacity(0.2)
                              : Colors.green.withOpacity(0.2),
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
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (widget.product.sku != null)
                        Text(
                          'SKU: ${widget.product.sku}',
                          style: TextStyle(
                            color:
                                widget.isDark ? Colors.white54 : Colors.black54,
                            fontSize: 12,
                          ),
                        ),
                      const SizedBox(width: 8),
                      Theme(
                        data: Theme.of(context).copyWith(
                          cardColor:
                              widget.isDark
                                  ? const Color(0xFF1E1E1E)
                                  : Colors.white,
                        ),
                        child: PopupMenuButton<String>(
                          icon: Icon(
                            Icons.more_vert,
                            color:
                                widget.isDark ? Colors.white54 : Colors.black54,
                            size: 20,
                          ),
                          padding: EdgeInsets.zero,
                          onSelected: (value) {
                            if (value == 'edit') {
                              showDialog(
                                context: context,
                                builder:
                                    (context) => ProductManagementModal(
                                      product: widget.product,
                                    ),
                              );
                            } else if (value == 'delete') {
                              _showDeleteDialog(context);
                            }
                          },
                          itemBuilder:
                              (context) => [
                                PopupMenuItem(
                                  value: 'edit',
                                  child: Row(
                                    children: [
                                      Icon(
                                        Icons.edit,
                                        color:
                                            widget.isDark
                                                ? Colors.white
                                                : Colors.black87,
                                        size: 18,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        'Edit',
                                        style: TextStyle(
                                          color:
                                              widget.isDark
                                                  ? Colors.white
                                                  : Colors.black87,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                PopupMenuItem(
                                  value: 'delete',
                                  child: Row(
                                    children: [
                                      const Icon(
                                        Icons.delete_outline,
                                        color: Colors.redAccent,
                                        size: 18,
                                      ),
                                      const SizedBox(width: 8),
                                      const Text(
                                        'Archive',
                                        style: TextStyle(
                                          color: Colors.redAccent,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              if (widget.product.imageUrl != null &&
                  widget.product.imageUrl!.isNotEmpty)
                Expanded(
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8.0),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.network(
                          widget.product.imageUrl!,
                          fit: BoxFit.contain,
                          errorBuilder:
                              (context, error, stackTrace) => Icon(
                                Icons.broken_image,
                                size: 40,
                                color:
                                    widget.isDark
                                        ? Colors.white24
                                        : Colors.black26,
                              ),
                        ),
                      ),
                    ),
                  ),
                )
              else
                const Spacer(),
              Text(
                widget.product.name,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: widget.isMobile ? 18 : 20,
                  fontWeight: FontWeight.w800,
                  color: widget.isDark ? Colors.white : Colors.black87,
                ),
              ),
              SizedBox(height: widget.isMobile ? 8 : 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'HUB STOCK',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1,
                          color:
                              widget.isDark ? Colors.white54 : Colors.black54,
                        ),
                      ),
                      Text(
                        '${widget.product.stockQuantity}',
                        style: TextStyle(
                          fontSize: widget.isMobile ? 24 : 32,
                          fontWeight: FontWeight.w900,
                          color:
                              isLowStock
                                  ? Colors.redAccent
                                  : (widget.isDark
                                      ? Colors.white
                                      : Colors.black87),
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove_circle_outline),
                        color: Colors.orange,
                        tooltip: 'Deduct',
                        iconSize: widget.isMobile ? 20 : 24,
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(),
                        onPressed:
                            () => showStockAdjustmentModal(
                              context,
                              widget.product,
                              'OUT',
                            ),
                      ),
                      SizedBox(width: widget.isMobile ? 8 : 12),
                      IconButton(
                        icon: const Icon(Icons.add_circle_outline),
                        color: Colors.green,
                        tooltip: 'Restock',
                        iconSize: widget.isMobile ? 20 : 24,
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(),
                        onPressed:
                            () => showStockAdjustmentModal(
                              context,
                              widget.product,
                              'IN',
                            ),
                      ),
                      SizedBox(width: widget.isMobile ? 8 : 12),
                      IconButton(
                        icon: const Icon(Icons.send_rounded),
                        color: Colors.blueAccent,
                        tooltip: 'Transfer',
                        iconSize: widget.isMobile ? 20 : 24,
                        padding: const EdgeInsets.all(4),
                        constraints: const BoxConstraints(),
                        style: IconButton.styleFrom(
                          backgroundColor: Colors.blueAccent.withOpacity(0.1),
                        ),
                        onPressed: () {
                          showDialog(
                            context: context,
                            builder:
                                (context) =>
                                    StockTransferModal(product: widget.product),
                          );
                        },
                      ),
                    ],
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

class _PartnerItemCard extends StatefulWidget {
  final PartnerInventory inventory;
  final Product product;
  final bool isDark;
  final bool isMobile;

  const _PartnerItemCard({
    required this.inventory,
    required this.product,
    required this.isDark,
    required this.isMobile,
  });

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
          padding: EdgeInsets.all(widget.isMobile ? 16.0 : 20.0),
          borderRadius: BorderRadius.circular(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color:
                          isLowStock
                              ? Colors.orange.withOpacity(0.2)
                              : Colors.green.withOpacity(0.2),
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
                    Expanded(
                      child: Text(
                        'SKU: ${widget.product.sku}',
                        textAlign: TextAlign.right,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color:
                              widget.isDark ? Colors.white54 : Colors.black54,
                          fontSize: 12,
                        ),
                      ),
                    ),
                ],
              ),
              if (widget.product.imageUrl != null &&
                  widget.product.imageUrl!.isNotEmpty)
                Expanded(
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8.0),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.network(
                          widget.product.imageUrl!,
                          fit: BoxFit.contain,
                          errorBuilder:
                              (context, error, stackTrace) => Icon(
                                Icons.broken_image,
                                size: 40,
                                color:
                                    widget.isDark
                                        ? Colors.white24
                                        : Colors.black26,
                              ),
                        ),
                      ),
                    ),
                  ),
                )
              else
                const Spacer(),
              Text(
                widget.product.name,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: widget.isMobile ? 18 : 20,
                  fontWeight: FontWeight.w800,
                  color: widget.isDark ? Colors.white : Colors.black87,
                ),
              ),
              SizedBox(height: widget.isMobile ? 8 : 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'PARTNER STOCK',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1,
                          color:
                              widget.isDark ? Colors.white54 : Colors.black54,
                        ),
                      ),
                      Text(
                        '${widget.inventory.stockQuantity}',
                        style: TextStyle(
                          fontSize: widget.isMobile ? 24 : 32,
                          fontWeight: FontWeight.w900,
                          color:
                              isLowStock
                                  ? Colors.orange
                                  : (widget.isDark
                                      ? Colors.white
                                      : Colors.black87),
                        ),
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.call_received_rounded),
                    color: Colors.purpleAccent,
                    tooltip: 'Recall Stock',
                    iconSize: widget.isMobile ? 20 : 24,
                    padding: const EdgeInsets.all(4),
                    constraints: const BoxConstraints(),
                    style: IconButton.styleFrom(
                      backgroundColor: Colors.purpleAccent.withValues(
                        alpha: 0.1,
                      ),
                    ),
                    onPressed: () {
                      showDialog(
                        context: context,
                        builder:
                            (context) => StockRecallModal(
                              product: widget.product,
                              inventory: widget.inventory,
                            ),
                      );
                    },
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
