import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/orders_provider.dart';
import '../providers/theme_provider.dart';
import '../widgets/glass_container.dart';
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

  static const _statuses = ['ALL', 'NEW', 'CONFIRMED', 'PACKED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED'];

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final ordersAsync = ref.watch(ordersProvider);

    return Scaffold(
      appBar: AppBar(
        iconTheme: const IconThemeData(color: Colors.white),
        title: const Text('Orders', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 20)),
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
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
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
                                  border: Border.all(color: isSelected ? const Color(0xFF10B981) : Colors.white.withOpacity(0.2)),
                                ),
                                child: Text(
                                  s == 'ALL' ? 'All' : s.replaceAll('_', ' '),
                                  style: TextStyle(color: isSelected ? Colors.white : Colors.white.withOpacity(0.7), fontSize: 12, fontWeight: isSelected ? FontWeight.bold : FontWeight.w500),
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
                            Text('No orders found', style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 20, fontWeight: FontWeight.bold)),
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
                        Text(name, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white)),
                        const SizedBox(height: 2),
                        Text('Order #${order.id.substring(0, 8)}', style: TextStyle(fontSize: 11, fontFamily: 'monospace', color: Colors.white.withOpacity(0.45))),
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
                  if (rawPhone != 'No phone') ...[
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(formattedPhone, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: Colors.white)),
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
                              Text('(WhatsApp)', style: TextStyle(fontSize: 11, color: Colors.white.withOpacity(0.4))),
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

                  // Product Details
                  if (items.isNotEmpty)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(12),
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.white.withOpacity(0.06)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(children: [
                            Icon(Icons.inventory_2_outlined, size: 14, color: Color(0xFF3B82F6)),
                            SizedBox(width: 6),
                            Text('Product Details:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                          ]),
                          const SizedBox(height: 6),
                          ...items.map((item) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('${item.quantity}x ${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6))),
                                Text('₦${NumberFormat('#,###').format(item.price ?? 0)}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),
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
                      color: Colors.white.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.white.withOpacity(0.06)),
                    ),
                    child: Row(
                      children: [
                        Icon(Icons.support_agent_rounded, size: 16, color: Colors.white.withOpacity(0.4)),
                        const SizedBox(width: 8),
                        const Text('Assigned Rep: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                        Expanded(
                          child: Text(
                            order.callRepName != null ? '👤 ${order.callRepName}' : 'Unassigned',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: order.callRepName != null ? FontWeight.w600 : FontWeight.normal,
                              fontStyle: order.callRepName != null ? FontStyle.normal : FontStyle.italic,
                              color: order.callRepName != null ? Colors.white : Colors.white.withOpacity(0.4),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Date
                  Row(children: [
                    Icon(Icons.calendar_today_rounded, size: 13, color: Colors.white.withOpacity(0.4)),
                    const SizedBox(width: 6),
                    Text(dateStr, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.5))),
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
                        Text('Total Amount:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: Colors.white.withOpacity(0.7))),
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
                  // Cancel | Schedule | Confirm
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
                          label: 'Schedule',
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
                                const Text('Confirm', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white)),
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
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.04),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: Colors.white.withOpacity(0.06)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: Colors.white.withOpacity(0.4)),
          const SizedBox(width: 8),
          Expanded(child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
              const SizedBox(height: 2),
              Text(value, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6), height: 1.4)),
            ],
          )),
        ],
      ),
    );
  }

  Widget _actionButton({required IconData icon, required String label, required Color color, required VoidCallback onTap, bool compact = false}) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: compact ? null : double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: color.withOpacity(0.35)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 14, color: color),
            SizedBox(width: compact ? 4 : 8),
            Text(label, style: TextStyle(fontSize: compact ? 11 : 13, fontWeight: FontWeight.w600, color: color)),
          ],
        ),
      ),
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
      decoration: BoxDecoration(color: badgeColor.withOpacity(0.2), borderRadius: BorderRadius.circular(20), border: Border.all(color: badgeColor.withOpacity(0.4))),
      child: Text(label, style: TextStyle(color: badgeColor, fontWeight: FontWeight.bold, fontSize: 10, letterSpacing: 0.5)),
    );
  }

  // ── Actions ──
  Future<void> _confirmOrder(Order order) async {
    setState(() => _isLoading = true);
    try {
      await Supabase.instance.client.from('orders').update({'status': 'CONFIRMED'}).eq('id', order.id);
      ref.invalidate(ordersProvider);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('✅ Order confirmed!'), backgroundColor: const Color(0xFF10B981), behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('❌ Failed: $e'), backgroundColor: Colors.redAccent, behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  void _showCancelDialog(Order order) {
    final reasonController = TextEditingController();
    showModalBottomSheet(
      context: context, isScrollControlled: true, backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(color: const Color(0xFF1A1A2E).withOpacity(0.95), borderRadius: const BorderRadius.vertical(top: Radius.circular(24)), border: Border.all(color: Colors.white.withOpacity(0.1))),
          child: Column(
            mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Cancel Order', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.redAccent)),
              const SizedBox(height: 16),
              const Text('Reason for Cancellation', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: Colors.white70)),
              const SizedBox(height: 8),
              TextField(controller: reasonController, maxLines: 3, style: const TextStyle(color: Colors.white), decoration: InputDecoration(hintText: 'e.g. Customer changed mind...', hintStyle: TextStyle(color: Colors.white.withOpacity(0.3)), filled: true, fillColor: Colors.white.withOpacity(0.08), border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none))),
              const SizedBox(height: 16),
              Row(children: [
                Expanded(child: GestureDetector(onTap: () => Navigator.pop(ctx), child: Container(padding: const EdgeInsets.symmetric(vertical: 12), decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))), child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600)))))),
                const SizedBox(width: 12),
                Expanded(child: GestureDetector(
                  onTap: () async {
                    if (reasonController.text.trim().isEmpty) return;
                    Navigator.pop(ctx);
                    await Supabase.instance.client.from('orders').update({'status': 'CANCELLED', 'cancel_reason': reasonController.text.trim()}).eq('id', order.id);
                    ref.invalidate(ordersProvider);
                    if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('Order cancelled.'), backgroundColor: Colors.redAccent, behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
                  },
                  child: Container(padding: const EdgeInsets.symmetric(vertical: 12), decoration: BoxDecoration(color: Colors.redAccent, borderRadius: BorderRadius.circular(10)), child: const Center(child: Text('Confirm Cancel', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)))),
                )),
              ]),
            ],
          ),
        ),
      ),
    );
  }

  void _showScheduleDialog(Order order) {
    DateTime? selectedDate;
    final commentController = TextEditingController();
    showModalBottomSheet(
      context: context, isScrollControlled: true, backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(color: const Color(0xFF1A1A2E).withOpacity(0.95), borderRadius: const BorderRadius.vertical(top: Radius.circular(24)), border: Border.all(color: Colors.white.withOpacity(0.1))),
          child: StatefulBuilder(
            builder: (ctx, setSheetState) => Column(
              mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(children: [Icon(Icons.calendar_today_rounded, size: 20, color: Color(0xFF3B82F6)), SizedBox(width: 8), Text('Schedule Follow-up', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF3B82F6)))]),
                const SizedBox(height: 16),
                GestureDetector(
                  onTap: () async {
                    final date = await showDatePicker(context: ctx, firstDate: DateTime.now(), lastDate: DateTime.now().add(const Duration(days: 365)));
                    if (date != null) {
                      final time = await showTimePicker(context: ctx, initialTime: TimeOfDay.now());
                      if (time != null) setSheetState(() => selectedDate = DateTime(date.year, date.month, date.day, time.hour, time.minute));
                    }
                  },
                  child: Container(
                    width: double.infinity, padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                    decoration: BoxDecoration(color: Colors.white.withOpacity(0.08), borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.white.withOpacity(0.12))),
                    child: Text(selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select date & time', style: TextStyle(color: selectedDate != null ? Colors.white : Colors.white.withOpacity(0.4), fontSize: 14)),
                  ),
                ),
                const SizedBox(height: 12),
                const Text('Comments (Optional)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: Colors.white70)),
                const SizedBox(height: 8),
                TextField(controller: commentController, maxLines: 2, style: const TextStyle(color: Colors.white), decoration: InputDecoration(hintText: 'e.g. Call back after 2pm...', hintStyle: TextStyle(color: Colors.white.withOpacity(0.3)), filled: true, fillColor: Colors.white.withOpacity(0.08), border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none))),
                const SizedBox(height: 16),
                Row(children: [
                  Expanded(child: GestureDetector(onTap: () => Navigator.pop(ctx), child: Container(padding: const EdgeInsets.symmetric(vertical: 12), decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))), child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600)))))),
                  const SizedBox(width: 12),
                  Expanded(child: GestureDetector(
                    onTap: () async {
                      if (selectedDate == null) return;
                      Navigator.pop(ctx);
                      await Supabase.instance.client.from('orders').update({'scheduled_date': selectedDate!.toIso8601String(), 'follow_up_comment': commentController.text.trim().isNotEmpty ? commentController.text.trim() : null}).eq('id', order.id);
                      ref.invalidate(ordersProvider);
                      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('📅 Order scheduled.'), backgroundColor: const Color(0xFF3B82F6), behavior: SnackBarBehavior.floating, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))));
                    },
                    child: Container(padding: const EdgeInsets.symmetric(vertical: 12), decoration: BoxDecoration(color: const Color(0xFF3B82F6), borderRadius: BorderRadius.circular(10)), child: const Center(child: Text('Save Schedule', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)))),
                  )),
                ]),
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
      'Order #${order.id.substring(0, 8)}\n$date\n$customerName\n${_formatPhone(phone)}\n${order.shippingAddress ?? ''}\n$itemsText\n₦${NumberFormat('#,###').format(order.totalAmount ?? 0)} (Payment on Delivery)',
    );
    launchUrl(Uri.parse('https://wa.me/?text=$msg'), mode: LaunchMode.externalApplication);
  }
}
