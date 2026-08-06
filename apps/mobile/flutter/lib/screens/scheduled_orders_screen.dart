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

class ScheduledOrdersScreen extends ConsumerStatefulWidget {
  const ScheduledOrdersScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<ScheduledOrdersScreen> createState() => _ScheduledOrdersScreenState();
}

class _ScheduledOrdersScreenState extends ConsumerState<ScheduledOrdersScreen> {
  String _searchQuery = '';
  String _scheduleFilter = 'TODAY'; // TODAY, TOMORROW, ALL
  bool _isLoading = false;



  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final ordersAsync = ref.watch(ordersProvider);

    return Scaffold(
      appBar: const DashboardAppBar(title: 'Scheduled Orders'),
      drawer: const DashboardDrawer(currentRoute: 'scheduled'),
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
                        style: TextStyle(color: isDark ? Colors.white : Colors.black),
                        decoration: InputDecoration(
                          hintText: 'Search by ID or customer...',
                          hintStyle: TextStyle(color: isDark ? Colors.white.withOpacity(0.5) : Colors.black.withOpacity(0.5)),
                          prefixIcon: Icon(Icons.search_rounded, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6)),
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.1),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                        decoration: BoxDecoration(
                          color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: isDark ? Colors.white.withOpacity(0.05) : Colors.black.withOpacity(0.05)),
                        ),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: _scheduleFilter,
                            dropdownColor: isDark ? const Color(0xFF1E293B) : Colors.white,
                            icon: Icon(Icons.calendar_today_rounded, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6), size: 20),
                            isExpanded: true,
                            style: TextStyle(color: isDark ? Colors.white : Colors.black, fontSize: 14, fontWeight: FontWeight.w600),
                            onChanged: (String? newValue) {
                              if (newValue != null) {
                                setState(() => _scheduleFilter = newValue);
                              }
                            },
                            items: ['TODAY', 'TOMORROW', 'ALL'].map<DropdownMenuItem<String>>((String value) {
                              String label = value == 'ALL' ? 'All Scheduled' : value == 'TODAY' ? 'Scheduled Today' : 'Scheduled Tomorrow';
                              return DropdownMenuItem<String>(
                                value: value,
                                child: Text(label),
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
                    final filtered = orders.where((o) {
                      final matchesSearch = _searchQuery.isEmpty ||
                          o.id.toLowerCase().contains(_searchQuery.toLowerCase()) ||
                          (o.customer?.fullName.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);
                      
                      if (o.scheduledDate == null) return false;
                      if (o.status == 'CONFIRMED' || o.status == 'DELIVERED' || o.status == 'CANCELLED') return false;
                      final date = DateTime.tryParse(o.scheduledDate!);
                      if (date == null) return false;
                      
                      final now = DateTime.now();
                      final today = DateTime(now.year, now.month, now.day);
                      final tomorrow = today.add(const Duration(days: 1));
                      final scheduledDay = DateTime(date.year, date.month, date.day);
                      
                      bool matchesFilter = false;
                      if (_scheduleFilter == 'TODAY') {
                        matchesFilter = scheduledDay.isAtSameMomentAs(today);
                      } else if (_scheduleFilter == 'TOMORROW') {
                        matchesFilter = scheduledDay.isAtSameMomentAs(tomorrow);
                      } else {
                        matchesFilter = true;
                      }
                      
                      return matchesSearch && matchesFilter;
                    }).toList();

                    if (filtered.isEmpty) {
                      return Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.check_circle_outline_rounded, size: 64, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
                            const SizedBox(height: 16),
                            Text('No orders found', style: TextStyle(color: isDark ? Colors.white.withOpacity(0.8) : Colors.black.withOpacity(0.8), fontSize: 20, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      );
                    }

                    return LayoutBuilder(
                      builder: (context, constraints) {
                        final width = constraints.maxWidth;
                        if (width > 800) {
                          int crossAxisCount = width > 1200 ? 3 : 2;
                          double spacing = 16.0;
                          double availableWidth = width - 32 - (spacing * (crossAxisCount - 1));
                          double cardWidth = (availableWidth / crossAxisCount) - 0.5;

                          return SingleChildScrollView(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                            child: Wrap(
                              spacing: spacing,
                              runSpacing: spacing,
                              children: filtered.map((order) => SizedBox(
                                width: cardWidth,
                                child: _buildOrderCard(context, order, isDark),
                              )).toList(),
                            ),
                          );
                        }

                        return ListView.builder(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          itemCount: filtered.length,
                          itemBuilder: (context, index) => _buildOrderCard(context, filtered[index], isDark),
                        );
                      }
                    );
                  },
                  loading: () => Center(child: CircularProgressIndicator(color: isDark ? Colors.white : Colors.black)),
                  error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.redAccent))),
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
    final formattedPhone = rawPhone != 'No phone' ? _formatPhone(rawPhone) : rawPhone;
    final formattedWhatsapp = customer?.whatsapp != null ? _formatPhone(customer!.whatsapp!) : formattedPhone;
    final items = order.orderItems;
    final dateStr = order.createdAt != null ? DateFormat('MMM dd, yyyy').format(order.createdAt!) : '—';

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: GlassContainer(
        padding: EdgeInsets.zero,
        borderRadius: BorderRadius.circular(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Card Header ──
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark ? Colors.white.withOpacity(0.05) : Colors.black.withOpacity(0.05),
                border: Border(bottom: BorderSide(color: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08))),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(name, style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: isDark ? Colors.white : Colors.black)),
                        const SizedBox(height: 2),
                        Text('Order #${order.id.substring(0, 8)}', style: TextStyle(fontSize: 11, fontFamily: 'monospace', color: isDark ? Colors.white.withOpacity(0.45) : Colors.black.withOpacity(0.45))),
                        if (order.scheduledDate != null) ...[
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: Colors.blue.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(color: Colors.blue.withOpacity(0.2)),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.calendar_today_rounded, size: 10, color: Colors.blueAccent),
                                const SizedBox(width: 4),
                                Text(
                                  'Scheduled: ${DateFormat('MMM dd, hh:mm a').format(DateTime.parse(order.scheduledDate!).toLocal())}',
                                  style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.blueAccent),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  _buildStatusBadge(order),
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
                        Text(formattedPhone, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: isDark ? Colors.white : Colors.black)),
                        GestureDetector(
                          onTap: () => launchUrl(Uri.parse('tel:$formattedPhone')),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: const Color(0xFF3B82F6).withOpacity(0.12),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.25)),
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
                    const SizedBox(height: 8),
                    // WhatsApp row
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Flexible(
                          child: Row(
                            children: [
                              Text(formattedWhatsapp, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: Color(0xFF10B981))),
                              const SizedBox(width: 6),
                              Text('(WhatsApp)', style: TextStyle(fontSize: 11, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4))),
                            ],
                          ),
                        ),
                        GestureDetector(
                          onTap: () {
                            final cleaned = formattedWhatsapp.replaceAll(RegExp(r'[^0-9]'), '');
                            launchUrl(Uri.parse('https://wa.me/$cleaned'), mode: LaunchMode.externalApplication);
                          },
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: const Color(0xFF10B981).withOpacity(0.12),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: const Color(0xFF10B981).withOpacity(0.25)),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.phone_rounded, size: 14, color: Color(0xFF10B981)),
                                SizedBox(width: 4),
                                Text('WA Call', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF10B981))),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                  ],

                  // Delivery Address
                  _infoBlock(Icons.location_on_outlined, 'Delivery Address:', order.shippingAddress ?? 'Address not specified'),
                  const SizedBox(height: 10),

                  if (order.assignedPartnerName != null) ...[
                    _infoBlock(Icons.handshake_rounded, 'Assigned Partner:', order.assignedPartnerName!),
                    const SizedBox(height: 10),
                  ],

                  // Product Details
                  if (items.isNotEmpty)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(12),
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: BoxDecoration(
                        color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(children: [
                            Icon(Icons.inventory_2_outlined, size: 14, color: Color(0xFF3B82F6)),
                            SizedBox(width: 6),
                            Text('Product Details:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ? Colors.white : Colors.black)),
                          ]),
                          const SizedBox(height: 6),
                          ...items.map((item) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('${item.quantity}x ${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6))),
                                Text('₦${NumberFormat('#,###').format(item.price ?? 0)}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: isDark ? Colors.white : Colors.black)),
                              ],
                            ),
                          )),
                        ],
                      ),
                    ),

                  // Assigned Call Rep
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 10),
                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                    ),
                    child: Row(
                      children: [
                        Icon(Icons.support_agent_rounded, size: 16, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
                        const SizedBox(width: 8),
                        Text('Assigned Rep: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ? Colors.white : Colors.black)),
                        Expanded(
                          child: Text(
                            order.callRepName != null ? '👤 ${order.callRepName}' : 'Unassigned',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: order.callRepName != null ? FontWeight.w600 : FontWeight.normal,
                              fontStyle: order.callRepName != null ? FontStyle.normal : FontStyle.italic,
                              color: order.callRepName != null 
                                  ? (isDark ? Colors.white : Colors.black) 
                                  : (isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Date
                  Row(children: [
                    Icon(Icons.calendar_today_rounded, size: 13, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
                    const SizedBox(width: 6),
                    Text(dateStr, style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.5) : Colors.black.withOpacity(0.5))),
                  ]),
                  const SizedBox(height: 10),

                  // Total Amount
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
                        Text('Total Amount:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: isDark ? Colors.white.withOpacity(0.7) : Colors.black.withOpacity(0.7))),
                        Text('₦${NumberFormat('#,###').format(order.totalAmount ?? 0)}', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Color(0xFF10B981))),
                      ],
                    ),
                  ),
                  if (order.discount != null && order.discount! > 0)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Row(mainAxisAlignment: MainAxisAlignment.end, children: [
                        Text('Discount: -₦${NumberFormat('#,###').format(order.discount ?? 0)}', style: const TextStyle(fontSize: 12, color: Colors.redAccent, fontWeight: FontWeight.w500)),
                      ]),
                    ),
                ],
              ),
            ),

            // ── Action Buttons ──
            Container(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: Column(
                children: [
                  // WhatsApp share
                  _actionButton(
                    icon: Icons.chat_rounded,
                    label: 'Share Details via WhatsApp',
                    color: const Color(0xFF10B981),
                    onTap: () => _openWhatsApp(order, name, rawPhone),
                  ),
                  const SizedBox(height: 8),
                  // 3-button row: Cancel | Schedule | Confirm
                  Row(
                    children: [
                      Expanded(
                        child: _actionButton(
                          icon: Icons.cancel_outlined,
                          label: 'Cancel',
                          color: const Color(0xFFEF4444),
                          onTap: () => _showCancelDialog(order),
                          compact: true,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _actionButton(
                          icon: Icons.calendar_today_rounded,
                          label: 'Reschedule',
                          color: const Color(0xFF3B82F6),
                          onTap: () => _showScheduleDialog(order),
                          compact: true,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: GestureDetector(
                          onTap: _isLoading ? null : () => _confirmOrder(order),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            decoration: BoxDecoration(
                              color: const Color(0xFF10B981),
                              borderRadius: BorderRadius.circular(8),
                              boxShadow: [BoxShadow(color: const Color(0xFF10B981).withOpacity(0.3), blurRadius: 8, offset: const Offset(0, 2))],
                            ),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                if (_isLoading)
                                  const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                                else
                                  const Icon(Icons.check_circle_rounded, size: 14, color: Colors.white),
                                const SizedBox(width: 4),
                                const Flexible(
                                  child: Text(
                                    'Confirm',
                                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
                                    overflow: TextOverflow.ellipsis,
                                    maxLines: 1,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _infoBlock(IconData icon, String label, String value) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
          const SizedBox(width: 8),
          Expanded(child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ? Colors.white : Colors.black)),
              const SizedBox(height: 2),
              Text(value, style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6), height: 1.4)),
            ],
          )),
        ],
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toUpperCase()) {
      case 'NEW': return const Color(0xFF3B82F6);
      case 'SCHEDULED': return const Color(0xFF3B82F6); // Blue for scheduled
      case 'CONFIRMED': return const Color(0xFFF59E0B);
      case 'PACKED': return const Color(0xFF8B5CF6);
      case 'ASSIGNED': return const Color(0xFF06B6D4);
      case 'IN_TRANSIT': return const Color(0xFF8B5CF6);
      case 'DELIVERED': return const Color(0xFF10B981);
      case 'RETURNED': return const Color(0xFFF97316);
      case 'CANCELLED': return const Color(0xFFEF4444);
      default: return const Color(0xFF6B7280);
    }
  }

  Widget _buildStatusBadge(Order order) {
    String status = order.status ?? 'UNKNOWN';
    if (status == 'NEW' && order.scheduledDate != null) {
      status = 'SCHEDULED';
    }
    
    Color badgeColor = _getStatusColor(status);
    String label = status.replaceAll('_', ' ');
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(color: badgeColor.withOpacity(0.2), borderRadius: BorderRadius.circular(20), border: Border.all(color: badgeColor.withOpacity(0.4))),
      child: Text(label, style: TextStyle(color: badgeColor, fontWeight: FontWeight.bold, fontSize: 10, letterSpacing: 0.5)),
    );
  }

  Widget _actionButton({required IconData icon, required String label, required Color color, required VoidCallback onTap, bool compact = false}) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: compact ? null : double.infinity,
        padding: EdgeInsets.symmetric(vertical: 10, horizontal: compact ? 0 : 0),
        decoration: BoxDecoration(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: color.withOpacity(0.35)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 14, color: color),
            SizedBox(width: compact ? 4 : 8),
            Flexible(
              child: Text(
                label,
                style: TextStyle(fontSize: compact ? 11 : 13, fontWeight: FontWeight.w600, color: color),
                overflow: TextOverflow.ellipsis,
                maxLines: 1,
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ── Actions ──
  Future<void> _confirmOrder(Order order) async {
    if (order.status == 'CONFIRMED') return;
    setState(() => _isLoading = true);
    try {
      String? assignedPartnerId;
      final customerState = order.customer?.state?.toLowerCase();
      
      if (customerState != null) {
        final partnersRes = await Supabase.instance.client
            .from('logistics_partners')
            .select('id, region, covered_locations')
            .eq('status', 'ACTIVE');
            
        for (var p in (partnersRes as List)) {
          final region = p['region']?.toString().toLowerCase() ?? '';
          final covered = List<String>.from(p['covered_locations'] ?? []).map((e) => e.toLowerCase()).toList();
          
          if (region.contains(customerState) || covered.contains(customerState)) {
            assignedPartnerId = p['id'];
            break;
          }
        }
      }

      final updateData = <String, dynamic>{'status': 'CONFIRMED'};
      if (assignedPartnerId != null) {
        updateData['assigned_partner_id'] = assignedPartnerId;
      }

      await Supabase.instance.client
          .from('orders')
          .update(updateData)
          .eq('id', order.id);

      if (assignedPartnerId != null) {
        await Supabase.instance.client.from('audit_logs').insert({
          'action_type': 'AUTO_ASSIGN',
          'entity': 'Order ${order.id}',
          'description': 'Auto-assigned to partner $assignedPartnerId based on state $customerState',
          'user_email': Supabase.instance.client.auth.currentUser?.email ?? 'System',
          'role': 'SYSTEM',
        });
      }
      ref.invalidate(ordersProvider);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('✅ Order confirmed and moved to dispatch!'),
            backgroundColor: const Color(0xFF10B981),
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('❌ Failed: $e'),
            backgroundColor: Colors.redAccent,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  void _showCancelDialog(Order order) {
    final isDark = ref.read(themeProvider) == ThemeMode.dark;
    final reasonController = TextEditingController();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Cancel Order', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.redAccent)),
              const SizedBox(height: 16),
              Text('Reason for Cancellation', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: isDark ? Colors.white70 : Colors.black87)),
              const SizedBox(height: 8),
              TextField(
                controller: reasonController,
                maxLines: 3,
                style: TextStyle(color: isDark ? Colors.white : Colors.black),
                decoration: InputDecoration(
                  hintText: 'e.g. Customer changed mind, unreachable...',
                  hintStyle: TextStyle(color: isDark ? Colors.white.withOpacity(0.3) : Colors.black.withOpacity(0.3)),
                  filled: true,
                  fillColor: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: GestureDetector(
                      onTap: () => Navigator.pop(ctx),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))),
                        child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600))),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: GestureDetector(
                      onTap: () async {
                        if (reasonController.text.trim().isEmpty) return;
                        Navigator.pop(ctx);
                        try {
                          await Supabase.instance.client.from('orders').update({
                            'status': 'CANCELLED',
                            'cancel_reason': reasonController.text.trim(),
                          }).eq('id', order.id);
                          ref.invalidate(ordersProvider);
                          if (mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('Order cancelled.'), backgroundColor: Colors.redAccent, behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
                          }
                        } catch (e) {
                          if (mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: $e'), backgroundColor: Colors.redAccent));
                          }
                        }
                      },
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        decoration: BoxDecoration(color: Colors.redAccent, borderRadius: BorderRadius.circular(10)),
                        child: const Center(child: Text('Confirm Cancel', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
                      ),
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

  void _showScheduleDialog(Order order) {
    final isDark = ref.read(themeProvider) == ThemeMode.dark;
    DateTime? selectedDate;
    final commentController = TextEditingController();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: StatefulBuilder(
            builder: (ctx, setSheetState) => Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.calendar_today_rounded, size: 20, color: Color(0xFF3B82F6)),
                    SizedBox(width: 8),
                    Text('Reschedule Follow-up', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF3B82F6))),
                  ],
                ),
                const SizedBox(height: 16),
                GestureDetector(
                  onTap: () async {
                    final date = await showDatePicker(context: ctx, firstDate: DateTime.now(), lastDate: DateTime.now().add(const Duration(days: 365)));
                    if (date != null) {
                      final time = await showTimePicker(context: ctx, initialTime: TimeOfDay.now());
                      if (time != null) {
                        setSheetState(() {
                          selectedDate = DateTime(date.year, date.month, date.day, time.hour, time.minute);
                        });
                      }
                    }
                  },
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.white.withOpacity(0.12)),
                    ),
                    child: Text(
                      selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select new date & time',
                      style: TextStyle(color: selectedDate != null ? Colors.white : Colors.white.withOpacity(0.4), fontSize: 14),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Text('Comments (Optional)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: isDark ? Colors.white70 : Colors.black87)),
                const SizedBox(height: 8),
                TextField(
                  controller: commentController,
                  maxLines: 2,
                  style: TextStyle(color: isDark ? Colors.white : Colors.black),
                  decoration: InputDecoration(
                    hintText: 'e.g. Call back after 2pm...',
                    hintStyle: TextStyle(color: Colors.white.withOpacity(0.3)),
                    filled: true,
                    fillColor: Colors.white.withOpacity(0.08),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => Navigator.pop(ctx),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))),
                          child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600))),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: GestureDetector(
                        onTap: () async {
                          if (selectedDate == null) return;
                          Navigator.pop(ctx);
                          try {
                            await Supabase.instance.client.from('orders').update({
                              'scheduled_date': selectedDate!.toIso8601String(),
                              'follow_up_comment': commentController.text.trim().isNotEmpty ? commentController.text.trim() : null,
                            }).eq('id', order.id);
                            ref.invalidate(ordersProvider);
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('📅 Order rescheduled.'), backgroundColor: const Color(0xFF3B82F6), behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
                            }
                          } catch (e) {
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: $e'), backgroundColor: Colors.redAccent));
                            }
                          }
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          decoration: BoxDecoration(color: const Color(0xFF3B82F6), borderRadius: BorderRadius.circular(10)),
                          child: const Center(child: Text('Save Schedule', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _openWhatsApp(Order order, String customerName, String phone) {
    if (phone == 'No phone') return;
    final cleaned = _formatPhone(phone).replaceAll(RegExp(r'[^0-9]'), '');
    final itemsText = order.orderItems.map((i) => '${i.productName}, ${i.quantity}Qty').join('\n');
    final date = DateFormat('dd/MM/yyyy').format(DateTime.now());
    final msg = Uri.encodeComponent(
      'Order #${order.id.substring(0, 8)}\n'
      '$date\n'
      '$customerName\n'
      '${_formatPhone(phone)}\n'
      '${order.shippingAddress ?? ''}\n'
      '$itemsText\n'
      '₦${NumberFormat('#,###').format(order.totalAmount ?? 0)} (Payment on Delivery)',
    );
    launchUrl(Uri.parse('https://wa.me/$cleaned?text=$msg'), mode: LaunchMode.externalApplication);
  }
}
