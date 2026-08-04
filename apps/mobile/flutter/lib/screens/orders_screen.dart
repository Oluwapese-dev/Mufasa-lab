import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/orders_provider.dart';
import '../providers/theme_provider.dart';
import '../widgets/glass_container.dart';
import '../models/order.dart';
import 'package:intl/intl.dart';

class OrdersScreen extends ConsumerStatefulWidget {
  const OrdersScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends ConsumerState<OrdersScreen> {
  String _searchQuery = '';
  String _statusFilter = 'ALL';

  static const _statuses = ['ALL', 'NEW', 'CONFIRMED', 'PACKED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED'];

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final ordersAsync = ref.watch(ordersProvider);

    return Scaffold(
      appBar: AppBar(
        iconTheme: const IconThemeData(color: Colors.white),
        title: const Text(
          'Orders Management',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 20),
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: Icon(isDark ? Icons.light_mode : Icons.dark_mode),
            color: Colors.white,
            onPressed: () => ref.read(themeProvider.notifier).toggle(),
          ),
        ],
      ),
      extendBodyBehindAppBar: true,
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: BoxDecoration(
          image: DecorationImage(
            image: const AssetImage('assets/splash.png'),
            fit: BoxFit.cover,
            colorFilter: ColorFilter.mode(
              const Color(0xFF10B981).withOpacity(isDark ? 0.5 : 0.8),
              BlendMode.color,
            ),
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Search & Filter Bar
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: GlassContainer(
                  padding: const EdgeInsets.all(12),
                  borderRadius: BorderRadius.circular(16),
                  child: Column(
                    children: [
                      // Search field
                      TextField(
                        onChanged: (v) => setState(() => _searchQuery = v),
                        style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color),
                        decoration: InputDecoration(
                          hintText: 'Search by ID or customer...',
                          hintStyle: TextStyle(color: Colors.white.withOpacity(0.5)),
                          prefixIcon: Icon(Icons.search_rounded, color: Colors.white.withOpacity(0.6)),
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.1),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide.none,
                          ),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        ),
                      ),
                      const SizedBox(height: 10),
                      // Status filter chips
                      SizedBox(
                        height: 34,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: _statuses.length,
                          separatorBuilder: (_, __) => const SizedBox(width: 8),
                          itemBuilder: (_, i) {
                            final s = _statuses[i];
                            final isSelected = _statusFilter == s;
                            return GestureDetector(
                              onTap: () => setState(() => _statusFilter = s),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 200),
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                                decoration: BoxDecoration(
                                  color: isSelected ? const Color(0xFF10B981) : Colors.white.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(
                                    color: isSelected ? const Color(0xFF10B981) : Colors.white.withOpacity(0.2),
                                  ),
                                ),
                                child: Text(
                                  s == 'ALL' ? 'All' : s.replaceAll('_', ' '),
                                  style: TextStyle(
                                    color: isSelected ? Colors.white : Colors.white.withOpacity(0.7),
                                    fontSize: 12,
                                    fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              // Orders list
              Expanded(
                child: ordersAsync.when(
                  data: (orders) {
                    final filtered = orders.where((o) {
                      final matchesSearch = _searchQuery.isEmpty ||
                          o.id.toLowerCase().contains(_searchQuery.toLowerCase()) ||
                          (o.customer?.fullName.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);
                      final matchesStatus = _statusFilter == 'ALL' || o.status == _statusFilter;
                      return matchesSearch && matchesStatus;
                    }).toList();

                    if (filtered.isEmpty) {
                      return Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.shopping_bag_outlined, size: 64, color: Colors.white.withOpacity(0.4)),
                            const SizedBox(height: 16),
                            Text(
                              'No orders found',
                              style: TextStyle(color: Colors.white.withOpacity(0.6), fontSize: 18),
                            ),
                          ],
                        ),
                      );
                    }

                    return ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: filtered.length,
                      itemBuilder: (context, index) {
                        final order = filtered[index];
                        return _buildOrderCard(context, order, isDark);
                      },
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator(color: Colors.white)),
                  error: (e, _) => Center(
                    child: Text('Error: $e', style: const TextStyle(color: Colors.redAccent)),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildOrderCard(BuildContext context, Order order, bool isDark) {
    final customerName = order.customer?.fullName ?? 'Customer';
    final customerState = order.customer?.state;
    final dateStr = order.createdAt != null
        ? DateFormat('MMM dd, yyyy').format(order.createdAt!)
        : '—';

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GestureDetector(
        onTap: () => _showOrderDetail(context, order, isDark),
        child: GlassContainer(
          padding: const EdgeInsets.all(16),
          borderRadius: BorderRadius.circular(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Row 1: Order ID + Status Badge
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '#${order.id.split('-')[0]}',
                    style: TextStyle(
                      fontFamily: 'monospace',
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                      color: Colors.white.withOpacity(0.7),
                    ),
                  ),
                  _buildStatusBadge(order.status ?? 'UNKNOWN'),
                ],
              ),
              const SizedBox(height: 10),
              // Row 2: Customer name + state
              Row(
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: const Color(0xFF10B981).withOpacity(0.2),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Center(
                      child: Icon(Icons.person_outline_rounded, color: Color(0xFF10B981), size: 20),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          customerName,
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                            fontSize: 15,
                            color: Colors.white,
                          ),
                        ),
                        if (customerState != null)
                          Text(
                            customerState,
                            style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.5)),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Divider
              Container(height: 1, color: Colors.white.withOpacity(0.1)),
              const SizedBox(height: 12),
              // Row 3: Date + Amount
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Icon(Icons.calendar_today_rounded, size: 14, color: Colors.white.withOpacity(0.5)),
                      const SizedBox(width: 6),
                      Text(
                        dateStr,
                        style: TextStyle(fontSize: 13, color: Colors.white.withOpacity(0.6)),
                      ),
                    ],
                  ),
                  Text(
                    '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                      color: Color(0xFF10B981),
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

  // ── Order Detail Bottom Sheet (mirrors the React Dialog) ──
  void _showOrderDetail(BuildContext context, Order order, bool isDark) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return DraggableScrollableSheet(
          initialChildSize: 0.85,
          minChildSize: 0.5,
          maxChildSize: 0.95,
          builder: (_, controller) {
            final customerName = order.customer?.fullName ?? 'Customer';
            final customerPhone = order.customer?.phone;
            final customerState = order.customer?.state;

            return Container(
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF1A1A2E).withOpacity(0.95) : const Color(0xFF0D3B2E).withOpacity(0.95),
                borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                border: Border.all(color: Colors.white.withOpacity(0.1)),
              ),
              child: ListView(
                controller: controller,
                padding: const EdgeInsets.all(24),
                children: [
                  // Handle bar
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.3),
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  // Header
                  Text(
                    'Order #${order.id.split('-')[0]}',
                    style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Placed on ${order.createdAt != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(order.createdAt!) : '—'}',
                    style: TextStyle(fontSize: 13, color: Colors.white.withOpacity(0.5)),
                  ),
                  const SizedBox(height: 20),

                  // Customer + Status row
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: _detailSection('CUSTOMER', [
                          Text(customerName, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: Colors.white)),
                          if (customerPhone != null)
                            Text('📞 $customerPhone', style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6), fontFamily: 'monospace')),
                        ]),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: _detailSection('STATUS', [
                          _buildStatusBadge(order.status ?? 'UNKNOWN'),
                        ]),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Shipping Address
                  _detailSection('SHIPPING ADDRESS & STATE', [
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.06),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.white.withOpacity(0.08)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            order.shippingAddress ?? 'No shipping address provided.',
                            style: TextStyle(fontSize: 14, color: Colors.white.withOpacity(0.8)),
                          ),
                          if (customerState != null) ...[
                            const SizedBox(height: 6),
                            Text(
                              'State: $customerState',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFFAB68FF)),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ]),
                  const SizedBox(height: 16),

                  // Additional Details
                  if (order.scheduledDate != null || order.followUpComment != null || (order.cancelReason != null && order.status == 'CANCELLED'))
                    _detailSection('ADDITIONAL DETAILS', [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.04),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.white.withOpacity(0.08)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (order.scheduledDate != null)
                              _detailRow('🗓️ Scheduled', order.scheduledDate!, Colors.amber),
                            if (order.followUpComment != null)
                              _detailRow('📝 Notes', '"${order.followUpComment!}"', Colors.white.withOpacity(0.7)),
                            if (order.cancelReason != null && order.status == 'CANCELLED')
                              Container(
                                margin: const EdgeInsets.only(top: 8),
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: Colors.red.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(8),
                                  border: Border.all(color: Colors.red.withOpacity(0.2)),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text('Cancellation Reason', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.redAccent)),
                                    const SizedBox(height: 4),
                                    Text(order.cancelReason!, style: const TextStyle(fontSize: 13, color: Colors.redAccent)),
                                  ],
                                ),
                              ),
                          ],
                        ),
                      ),
                    ]),
                  const SizedBox(height: 16),

                  // Financial Summary
                  _detailSection('FINANCIAL SUMMARY', [
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        color: const Color(0xFF10B981).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFF10B981).withOpacity(0.2)),
                      ),
                      child: Column(
                        children: [
                          if (order.discount != null && order.discount! > 0) ...[
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('Discount', style: TextStyle(color: Colors.white.withOpacity(0.6), fontSize: 14)),
                                Text(
                                  '-₦${NumberFormat('#,###').format(order.discount ?? 0)}',
                                  style: const TextStyle(color: Colors.redAccent, fontWeight: FontWeight.w600, fontSize: 14),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Container(height: 1, color: Colors.white.withOpacity(0.1)),
                            const SizedBox(height: 10),
                          ],
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('Total Amount', style: TextStyle(color: Colors.white.withOpacity(0.8), fontWeight: FontWeight.w500)),
                              Text(
                                '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}',
                                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ]),
                  const SizedBox(height: 24),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Widget _detailSection(String title, List<Widget> children) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.bold,
            color: Colors.white.withOpacity(0.4),
            letterSpacing: 1.2,
          ),
        ),
        const SizedBox(height: 8),
        ...children,
      ],
    );
  }

  Widget _detailRow(String label, String value, Color valueColor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(label, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.5))),
          ),
          Expanded(
            child: Text(value, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: valueColor)),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    Color badgeColor;
    String label = status.replaceAll('_', ' ');
    switch (status.toUpperCase()) {
      case 'NEW':
        badgeColor = const Color(0xFF3B82F6); // Blue
        break;
      case 'CONFIRMED':
        badgeColor = const Color(0xFFF59E0B); // Amber
        break;
      case 'PACKED':
        badgeColor = const Color(0xFF8B5CF6); // Purple
        break;
      case 'ASSIGNED':
        badgeColor = const Color(0xFF06B6D4); // Cyan
        break;
      case 'IN_TRANSIT':
        badgeColor = const Color(0xFF8B5CF6); // Purple
        break;
      case 'DELIVERED':
        badgeColor = const Color(0xFF10B981); // Green
        break;
      case 'RETURNED':
        badgeColor = const Color(0xFFF97316); // Orange
        break;
      case 'CANCELLED':
        badgeColor = const Color(0xFFEF4444); // Red
        break;
      default:
        badgeColor = const Color(0xFF6B7280); // Gray
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(
        color: badgeColor.withOpacity(0.2),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: badgeColor.withOpacity(0.4)),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: badgeColor,
          fontWeight: FontWeight.bold,
          fontSize: 11,
          letterSpacing: 0.5,
        ),
      ),
    );
  }
}
