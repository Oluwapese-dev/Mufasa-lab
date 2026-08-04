import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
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
          'Orders',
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
                        style: const TextStyle(color: Colors.white),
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
              // ── Orders List ──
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
                            Icon(Icons.check_circle_outline_rounded, size: 64, color: Colors.white.withOpacity(0.4)),
                            const SizedBox(height: 16),
                            Text('All Caught Up!', style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 20, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 6),
                            Text('No orders matching your criteria.', style: TextStyle(color: Colors.white.withOpacity(0.5), fontSize: 14)),
                          ],
                        ),
                      );
                    }

                    return ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: filtered.length,
                      itemBuilder: (context, index) => _buildOrderCard(context, filtered[index], isDark),
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator(color: Colors.white)),
                  error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.redAccent))),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ══════════════════════════════════════════════════════
  // ORDER CARD — mirrors the React web app's mobile card
  // ══════════════════════════════════════════════════════
  Widget _buildOrderCard(BuildContext context, Order order, bool isDark) {
    final customerName = order.customer?.fullName ?? 'Valued Customer';
    final customerPhone = order.customer?.phone;
    final customerState = order.customer?.state;
    final dateStr = order.createdAt != null
        ? DateFormat('MMM dd, yyyy').format(order.createdAt!)
        : '—';

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: GlassContainer(
        padding: EdgeInsets.zero,
        borderRadius: BorderRadius.circular(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Card Header: Customer Name + Order ID + Badge ──
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                border: Border(bottom: BorderSide(color: Colors.white.withOpacity(0.08))),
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
                          customerName,
                          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Order #${order.id.substring(0, 8)}',
                          style: TextStyle(fontSize: 11, fontFamily: 'monospace', color: Colors.white.withOpacity(0.45)),
                        ),
                      ],
                    ),
                  ),
                  _buildStatusBadge(order.status ?? 'UNKNOWN'),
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
                  if (customerPhone != null) ...[
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          customerPhone,
                          style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: Colors.white),
                        ),
                        GestureDetector(
                          onTap: () => launchUrl(Uri.parse('tel:$customerPhone')),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: const Color(0xFF3B82F6).withOpacity(0.15),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.3)),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.phone_rounded, size: 14, color: Color(0xFF3B82F6)),
                                SizedBox(width: 4),
                                Text('Call Now', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF3B82F6))),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                  ],

                  // Delivery Address block
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.05),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.white.withOpacity(0.06)),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.location_on_outlined, size: 16, color: Colors.white.withOpacity(0.4)),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('Delivery Address:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                              const SizedBox(height: 2),
                              Text(
                                order.shippingAddress ?? 'Address not specified',
                                style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6), height: 1.4),
                              ),
                              if (customerState != null) ...[
                                const SizedBox(height: 4),
                                Text(
                                  customerState,
                                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFFAB68FF)),
                                ),
                              ],
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 10),

                  // Date row
                  Row(
                    children: [
                      Icon(Icons.calendar_today_rounded, size: 13, color: Colors.white.withOpacity(0.4)),
                      const SizedBox(width: 6),
                      Text(dateStr, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.5))),
                    ],
                  ),
                  const SizedBox(height: 10),

                  // Scheduled date (if present)
                  if (order.scheduledDate != null)
                    Container(
                      width: double.infinity,
                      margin: const EdgeInsets.only(bottom: 10),
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: const Color(0xFF3B82F6).withOpacity(0.08),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.15)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(Icons.event_rounded, size: 14, color: Color(0xFF3B82F6)),
                              SizedBox(width: 6),
                              Text('Scheduled For:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF93C5FD))),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(order.scheduledDate!, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.7))),
                          if (order.followUpComment != null) ...[
                            const SizedBox(height: 6),
                            Text('"${order.followUpComment}"', style: TextStyle(fontSize: 11, fontStyle: FontStyle.italic, color: Colors.white.withOpacity(0.5))),
                          ],
                        ],
                      ),
                    ),

                  // Total amount row — green highlight
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF10B981).withOpacity(0.12),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: const Color(0xFF10B981).withOpacity(0.25)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Total Amount:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: Colors.white.withOpacity(0.7))),
                        Text(
                          '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}',
                          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                        ),
                      ],
                    ),
                  ),

                  // Discount row (if present)
                  if (order.discount != null && order.discount! > 0)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          Text(
                            'Discount: -₦${NumberFormat('#,###').format(order.discount ?? 0)}',
                            style: const TextStyle(fontSize: 12, color: Colors.redAccent, fontWeight: FontWeight.w500),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),

            // ── Action Buttons (matching the React card footer) ──
            Container(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: Column(
                children: [
                  // WhatsApp button
                  GestureDetector(
                    onTap: () {
                      final phone = order.customer?.phone ?? '';
                      if (phone.isNotEmpty) {
                        final cleaned = phone.startsWith('0') ? '234${phone.substring(1)}' : phone;
                        final msg = Uri.encodeComponent(
                          '${order.createdAt != null ? DateFormat('MMM dd, yyyy').format(order.createdAt!) : ''}\n'
                          '$customerName\n'
                          '$phone\n'
                          '${order.shippingAddress ?? ''}\n'
                          '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)} (Payment on Delivery)',
                        );
                        launchUrl(Uri.parse('https://wa.me/$cleaned?text=$msg'), mode: LaunchMode.externalApplication);
                      }
                    },
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      decoration: BoxDecoration(
                        color: Colors.transparent,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: const Color(0xFF10B981).withOpacity(0.35)),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.chat_rounded, size: 16, color: const Color(0xFF10B981).withOpacity(0.9)),
                          const SizedBox(width: 8),
                          Text('Share Details via WhatsApp', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: const Color(0xFF10B981).withOpacity(0.9))),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  // View details button
                  GestureDetector(
                    onTap: () => _showOrderDetail(context, order, isDark),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      decoration: BoxDecoration(
                        color: const Color(0xFF3B82F6).withOpacity(0.15),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.3)),
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.visibility_rounded, size: 16, color: Color(0xFF93C5FD)),
                          SizedBox(width: 8),
                          Text('View Full Details', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF93C5FD))),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ── Order Detail Bottom Sheet ──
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
                  Center(
                    child: Container(
                      width: 40, height: 4,
                      decoration: BoxDecoration(color: Colors.white.withOpacity(0.3), borderRadius: BorderRadius.circular(2)),
                    ),
                  ),
                  const SizedBox(height: 20),
                  Text('Order #${order.id.split('-')[0]}', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white)),
                  const SizedBox(height: 4),
                  Text(
                    'Placed on ${order.createdAt != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(order.createdAt!) : '—'}',
                    style: TextStyle(fontSize: 13, color: Colors.white.withOpacity(0.5)),
                  ),
                  const SizedBox(height: 20),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(child: _detailSection('CUSTOMER', [
                        Text(order.customer?.fullName ?? 'Customer', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: Colors.white)),
                        if (order.customer?.phone != null)
                          Text('📞 ${order.customer!.phone}', style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6), fontFamily: 'monospace')),
                      ])),
                      const SizedBox(width: 16),
                      Expanded(child: _detailSection('STATUS', [_buildStatusBadge(order.status ?? 'UNKNOWN')])),
                    ],
                  ),
                  const SizedBox(height: 16),
                  if (order.followUpComment != null)
                    _detailSection('FOLLOW-UP COMMENT', [
                      Container(
                        width: double.infinity, padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF59E0B).withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: const Color(0xFFF59E0B).withOpacity(0.3)),
                        ),
                        child: Text(order.followUpComment!, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFFFCD34D))),
                      ),
                    ]),
                  const SizedBox(height: 16),
                  _detailSection('SHIPPING ADDRESS', [
                    Container(
                      width: double.infinity, padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.06),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.white.withOpacity(0.08)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(order.shippingAddress ?? 'No shipping address provided.', style: TextStyle(fontSize: 14, color: Colors.white.withOpacity(0.8))),
                          if (order.customer?.state != null) ...[
                            const SizedBox(height: 6),
                            Text('State: ${order.customer!.state}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFFAB68FF))),
                          ],
                        ],
                      ),
                    ),
                  ]),
                  const SizedBox(height: 16),
                  _detailSection('FINANCIAL SUMMARY', [
                    Container(
                      width: double.infinity, padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        color: const Color(0xFF10B981).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFF10B981).withOpacity(0.2)),
                      ),
                      child: Column(
                        children: [
                          if (order.discount != null && order.discount! > 0) ...[
                            Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                              Text('Discount', style: TextStyle(color: Colors.white.withOpacity(0.6), fontSize: 14)),
                              Text('-₦${NumberFormat('#,###').format(order.discount ?? 0)}', style: const TextStyle(color: Colors.redAccent, fontWeight: FontWeight.w600, fontSize: 14)),
                            ]),
                            const SizedBox(height: 10),
                            Container(height: 1, color: Colors.white.withOpacity(0.1)),
                            const SizedBox(height: 10),
                          ],
                          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                            Text('Total Amount', style: TextStyle(color: Colors.white.withOpacity(0.8), fontWeight: FontWeight.w500)),
                            Text('₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white)),
                          ]),
                        ],
                      ),
                    ),
                  ]),
                  const SizedBox(height: 24),
                  if (order.cancelReason != null && order.status == 'CANCELLED')
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.red.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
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
        Text(title, style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white.withOpacity(0.4), letterSpacing: 1.2)),
        const SizedBox(height: 8),
        ...children,
      ],
    );
  }

  Widget _buildStatusBadge(String status) {
    Color badgeColor;
    String label = status.replaceAll('_', ' ');
    switch (status.toUpperCase()) {
      case 'NEW': badgeColor = const Color(0xFF3B82F6); break;
      case 'CONFIRMED': badgeColor = const Color(0xFFF59E0B); break;
      case 'PACKED': badgeColor = const Color(0xFF8B5CF6); break;
      case 'ASSIGNED': badgeColor = const Color(0xFF06B6D4); break;
      case 'IN_TRANSIT': badgeColor = const Color(0xFF8B5CF6); break;
      case 'DELIVERED': badgeColor = const Color(0xFF10B981); break;
      case 'RETURNED': badgeColor = const Color(0xFFF97316); break;
      case 'CANCELLED': badgeColor = const Color(0xFFEF4444); break;
      default: badgeColor = const Color(0xFF6B7280);
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(
        color: badgeColor.withOpacity(0.2),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: badgeColor.withOpacity(0.4)),
      ),
      child: Text(label, style: TextStyle(color: badgeColor, fontWeight: FontWeight.bold, fontSize: 10, letterSpacing: 0.5)),
    );
  }
}
