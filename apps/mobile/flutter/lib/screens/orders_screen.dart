import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/orders_provider.dart';
import '../providers/theme_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/app_background.dart';
import '../models/order.dart';
import 'package:intl/intl.dart';

String _formatPhone(String phone) {
  String clean = phone.replaceAll(RegExp(r'[^0-9]'), '');
  if (clean.startsWith('0')) {
    clean = '234${clean.substring(1)}';
  } else if (clean.length == 10 && !clean.startsWith('234')) {
    clean = '234$clean';
  }
  return '+$clean';
}

class OrdersScreen extends ConsumerStatefulWidget {
  const OrdersScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends ConsumerState<OrdersScreen> {
  String _searchQuery = '';
  String _statusFilter = 'ALL';
  bool _isLoading = false;

  static const _statuses = [
    'ALL',
    'NEW',
    'CONFIRMED',
    'PACKED',
    'ASSIGNED',
    'IN_TRANSIT',
    'DELIVERED',
    'RETURNED',
    'CANCELLED',
  ];

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final ordersAsync = ref.watch(ordersProvider);

    return Scaffold(
      appBar: const DashboardAppBar(title: 'Orders'),
      drawer: const DashboardDrawer(currentRoute: 'orders'),
      extendBodyBehindAppBar: true,
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              // ── Search & Filter Bar ──
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: GlassContainer(
                  padding: const EdgeInsets.all(12),
                  borderRadius: BorderRadius.circular(16),
                  child: Column(
                    children: [
                      TextField(
                        onChanged: (v) => setState(() => _searchQuery = v),

                        decoration: InputDecoration(
                          hintText: 'Search by ID or customer...',
                          hintStyle: TextStyle(
                            color:
                                isDark
                                    ? Colors.white.withOpacity(0.5)
                                    : Colors.black.withOpacity(0.5),
                          ),
                          prefixIcon: Icon(
                            Icons.search_rounded,
                            color:
                                isDark
                                    ? Colors.white.withOpacity(0.6)
                                    : Colors.black.withOpacity(0.6),
                          ),
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.1),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide.none,
                          ),
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 16,
                            vertical: 12,
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color:
                              isDark
                                  ? Colors.white.withOpacity(0.1)
                                  : Colors.black.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color:
                                isDark
                                    ? Colors.white.withOpacity(0.05)
                                    : Colors.black.withOpacity(0.05),
                          ),
                        ),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: _statusFilter,
                            dropdownColor:
                                isDark ? const Color(0xFF1E293B) : Colors.white,
                            icon: Icon(
                              Icons.filter_list_rounded,
                              color:
                                  isDark
                                      ? Colors.white.withOpacity(0.6)
                                      : Colors.black.withOpacity(0.6),
                              size: 22,
                            ),
                            isExpanded: true,
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                            ),
                            onChanged: (String? newValue) {
                              if (newValue != null) {
                                setState(() => _statusFilter = newValue);
                              }
                            },
                            items:
                                _statuses.map<DropdownMenuItem<String>>((
                                  String value,
                                ) {
                                  return DropdownMenuItem<String>(
                                    value: value,
                                    child: Row(
                                      children: [
                                        if (value != 'ALL') ...[
                                          Container(
                                            width: 10,
                                            height: 10,
                                            decoration: BoxDecoration(
                                              shape: BoxShape.circle,
                                              color: _getStatusColor(value),
                                            ),
                                          ),
                                          const SizedBox(width: 10),
                                        ],
                                        Text(
                                          value == 'ALL'
                                              ? 'All Orders (No Filter)'
                                              : value.replaceAll('_', ' '),
                                        ),
                                      ],
                                    ),
                                  );
                                }).toList(),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              // ── Orders List ──
              Expanded(
                child: ordersAsync.when(
                  data: (orders) {
                    final filtered =
                        orders.where((o) {
                          final matchesSearch =
                              _searchQuery.isEmpty ||
                              o.id.toLowerCase().contains(
                                _searchQuery.toLowerCase(),
                              ) ||
                              (o.customer?.fullName.toLowerCase().contains(
                                    _searchQuery.toLowerCase(),
                                  ) ??
                                  false);
                          final matchesStatus =
                              _statusFilter == 'ALL' ||
                              o.status == _statusFilter;
                          return matchesSearch && matchesStatus;
                        }).toList();

                    if (filtered.isEmpty) {
                      return Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.check_circle_outline_rounded,
                              size: 64,
                              color:
                                  isDark
                                      ? Colors.white.withOpacity(0.4)
                                      : Colors.black.withOpacity(0.4),
                            ),
                            const SizedBox(height: 16),
                            Text(
                              'No orders found',
                              style: TextStyle(
                                color:
                                    isDark
                                        ? Colors.white.withOpacity(0.8)
                                        : Colors.black.withOpacity(0.8),
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      );
                    }

                    final width = MediaQuery.of(context).size.width;
                    if (width > 800) {
                      int crossAxisCount = width > 1200 ? 3 : 2;
                      double spacing = 16.0;
                      double availableWidth =
                          width - 32 - (spacing * (crossAxisCount - 1));
                      double cardWidth =
                          (availableWidth / crossAxisCount) - 0.5;

                      return SingleChildScrollView(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        child: Wrap(
                          spacing: spacing,
                          runSpacing: spacing,
                          children:
                              filtered
                                  .map(
                                    (order) => SizedBox(
                                      width: cardWidth,
                                      child: _buildOrderCard(
                                        context,
                                        order,
                                        isDark,
                                      ),
                                    ),
                                  )
                                  .toList(),
                        ),
                      );
                    }

                    return ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: filtered.length,
                      itemBuilder:
                          (context, index) => Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: _buildOrderCard(
                              context,
                              filtered[index],
                              isDark,
                            ),
                          ),
                    );
                  },
                  loading: () => Center(child: CircularProgressIndicator()),
                  error:
                      (e, _) => Center(
                        child: Text(
                          'Error: $e',
                          style: const TextStyle(color: Colors.redAccent),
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

  Widget _buildOrderCard(BuildContext context, Order order, bool isDark) {
    final customer = order.customer;
    final name = customer?.fullName ?? 'Valued Customer';
    final rawPhone = customer?.phone ?? customer?.whatsapp ?? 'No phone';
    final formattedPhone =
        rawPhone != 'No phone' ? _formatPhone(rawPhone) : rawPhone;
    final formattedWhatsapp =
        customer?.whatsapp != null
            ? _formatPhone(customer!.whatsapp!)
            : formattedPhone;
    final items = order.orderItems;
    final dateStr =
        order.createdAt != null
            ? DateFormat('MMM dd, yyyy').format(order.createdAt!)
            : '—';

    return GlassContainer(
      padding: EdgeInsets.zero,
      borderRadius: BorderRadius.circular(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // ── Card Header ──
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color:
                  isDark
                      ? Colors.white.withOpacity(0.05)
                      : Colors.black.withOpacity(0.05),
              border: Border(
                bottom: BorderSide(
                  color:
                      isDark
                          ? Colors.white.withOpacity(0.08)
                          : Colors.black.withOpacity(0.08),
                ),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        name,
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Order #${order.id.substring(0, 8)}',
                        style: TextStyle(
                          fontSize: 11,
                          fontFamily: 'monospace',
                          color:
                              isDark
                                  ? Colors.white.withOpacity(0.45)
                                  : Colors.black.withOpacity(0.45),
                        ),
                      ),
                    ],
                  ),
                ),
                _buildStatusBadge(context, order),
              ],
            ),
          ),

          // ── Card Body ──
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Phone row with Call button
                if (rawPhone != 'No phone') ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        formattedPhone,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      GestureDetector(
                        onTap:
                            () => launchUrl(Uri.parse('tel:$formattedPhone')),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFF3B82F6).withOpacity(0.12),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: const Color(0xFF3B82F6).withOpacity(0.25),
                            ),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.phone_rounded,
                                size: 14,
                                color: Color(0xFF3B82F6),
                              ),
                              SizedBox(width: 4),
                              Text(
                                'Call Now',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: Color(0xFF3B82F6),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  // WhatsApp row
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Flexible(
                        child: Row(
                          children: [
                            Text(
                              formattedWhatsapp,
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFF10B981),
                              ),
                            ),
                            const SizedBox(width: 6),
                            Text(
                              '(WhatsApp)',
                              style: TextStyle(
                                fontSize: 11,
                                color:
                                    isDark
                                        ? Colors.white.withOpacity(0.4)
                                        : Colors.black.withOpacity(0.4),
                              ),
                            ),
                          ],
                        ),
                      ),
                      GestureDetector(
                        onTap: () {
                          final cleaned = formattedWhatsapp.replaceAll(
                            RegExp(r'[^0-9]'),
                            '',
                          );
                          launchUrl(
                            Uri.parse('https://wa.me/$cleaned'),
                            mode: LaunchMode.externalApplication,
                          );
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFF10B981).withOpacity(0.12),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: const Color(0xFF10B981).withOpacity(0.25),
                            ),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.phone_rounded,
                                size: 14,
                                color: Color(0xFF10B981),
                              ),
                              SizedBox(width: 4),
                              Text(
                                'WA Call',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: Color(0xFF10B981),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                ],

                // Delivery Address
                _infoBlock(
                  Icons.location_on_outlined,
                  'Delivery Address:',
                  order.shippingAddress ?? 'Address not specified',
                ),
                const SizedBox(height: 10),

                if (order.assignedPartnerName != null) ...[
                  _infoBlock(
                    Icons.handshake_rounded,
                    'Assigned Partner:',
                    order.assignedPartnerName!,
                  ),
                  const SizedBox(height: 10),
                ],

                // Product Details
                if (items.isNotEmpty)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 10),
                    decoration: BoxDecoration(
                      color:
                          isDark
                              ? Colors.white.withOpacity(0.04)
                              : Colors.black.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color:
                            isDark
                                ? Colors.white.withOpacity(0.06)
                                : Colors.black.withOpacity(0.06),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(
                              Icons.inventory_2_outlined,
                              size: 14,
                              color: Color(0xFF3B82F6),
                            ),
                            SizedBox(width: 6),
                            Text(
                              'Product Details:',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        ...items.map(
                          (item) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  '${item.quantity}x ${item.productName ?? 'Product'}',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color:
                                        isDark
                                            ? Colors.white.withOpacity(0.6)
                                            : Colors.black.withOpacity(0.6),
                                  ),
                                ),
                                Text(
                                  '₦${NumberFormat('#,###').format(item.price ?? 0)}',
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                // Assigned Call Rep
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 10),
                  decoration: BoxDecoration(
                    color:
                        isDark
                            ? Colors.white.withOpacity(0.04)
                            : Colors.black.withOpacity(0.04),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color:
                          isDark
                              ? Colors.white.withOpacity(0.06)
                              : Colors.black.withOpacity(0.06),
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        Icons.support_agent_rounded,
                        size: 16,
                        color:
                            isDark
                                ? Colors.white.withOpacity(0.4)
                                : Colors.black.withOpacity(0.4),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        'Assigned Rep: ',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Expanded(
                        child: Text(
                          order.callRepName != null
                              ? '👤 ${order.callRepName}'
                              : 'Unassigned',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight:
                                order.callRepName != null
                                    ? FontWeight.w600
                                    : FontWeight.normal,
                            fontStyle:
                                order.callRepName != null
                                    ? FontStyle.normal
                                    : FontStyle.italic,
                            color:
                                order.callRepName != null
                                    ? (isDark ? Colors.white : Colors.black)
                                    : (isDark
                                        ? Colors.white.withOpacity(0.4)
                                        : Colors.black.withOpacity(0.4)),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                // Date
                Row(
                  children: [
                    Icon(
                      Icons.calendar_today_rounded,
                      size: 13,
                      color:
                          isDark
                              ? Colors.white.withOpacity(0.4)
                              : Colors.black.withOpacity(0.4),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      dateStr,
                      style: TextStyle(
                        fontSize: 12,
                        color:
                            isDark
                                ? Colors.white.withOpacity(0.5)
                                : Colors.black.withOpacity(0.5),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),

                // Total Amount
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFF10B981).withOpacity(0.12),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: const Color(0xFF10B981).withOpacity(0.25),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Total Amount:',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          color:
                              isDark
                                  ? Colors.white.withOpacity(0.7)
                                  : Colors.black.withOpacity(0.7),
                        ),
                      ),
                      Text(
                        '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}',
                        style: const TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF10B981),
                        ),
                      ),
                    ],
                  ),
                ),
                if (order.discount != null && order.discount! > 0)
                  Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        Text(
                          'Discount: -₦${NumberFormat('#,###').format(order.discount ?? 0)}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: Colors.redAccent,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                // ── No Action Buttons Here (View Only) ──
                const SizedBox(height: 10),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _infoBlock(IconData icon, String label, String value) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color:
            isDark
                ? Colors.white.withOpacity(0.04)
                : Colors.black.withOpacity(0.04),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color:
              isDark
                  ? Colors.white.withOpacity(0.06)
                  : Colors.black.withOpacity(0.06),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(
            icon,
            size: 16,
            color:
                isDark
                    ? Colors.white.withOpacity(0.4)
                    : Colors.black.withOpacity(0.4),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: TextStyle(
                    fontSize: 12,
                    color:
                        isDark
                            ? Colors.white.withOpacity(0.6)
                            : Colors.black.withOpacity(0.6),
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toUpperCase()) {
      case 'NEW':
        return const Color(0xFF3B82F6);
      case 'SCHEDULED':
        return const Color(0xFF3B82F6); // Blue for scheduled
      case 'CONFIRMED':
        return const Color(0xFFF59E0B);
      case 'PACKED':
        return const Color(0xFF8B5CF6);
      case 'ASSIGNED':
        return const Color(0xFF06B6D4);
      case 'IN_TRANSIT':
        return const Color(0xFF8B5CF6);
      case 'DELIVERED':
        return const Color(0xFF10B981);
      case 'RETURNED':
        return const Color(0xFFF97316);
      case 'CANCELLED':
        return const Color(0xFFEF4444);
      default:
        return const Color(0xFF6B7280);
    }
  }

  Widget _buildStatusBadge(BuildContext context, Order order) {
    String status = order.status ?? 'UNKNOWN';
    if (status == 'NEW' && order.scheduledDate != null) {
      status = 'SCHEDULED';
    }

    Color badgeColor = _getStatusColor(status);
    String label = status.replaceAll('_', ' ');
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
          fontSize: 10,
          letterSpacing: 0.5,
        ),
      ),
    );
  }
}
