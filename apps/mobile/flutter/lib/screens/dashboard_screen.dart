import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'login_screen.dart';
import 'orders_screen.dart';
import 'call_center_screen.dart';
import 'customers_screen.dart';
import 'scheduled_orders_screen.dart';
import 'overdue_orders_screen.dart';
import '../widgets/glass_container.dart';
import '../providers/theme_provider.dart';
import '../providers/orders_provider.dart';
import '../providers/customers_provider.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  Future<void> _signOut() async {
    await Supabase.instance.client.auth.signOut();
    if (!mounted) return;
    Navigator.of(
      context,
    ).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
  }

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;

    return Scaffold(
      appBar: const DashboardAppBar(title: 'Mufasa Dashboard'),
      drawer: const DashboardDrawer(currentRoute: 'dashboard'),
      extendBodyBehindAppBar: true,
      body: AppBackground(
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 16),
                Text(
                  'KPI Overview',
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: isDark ? Colors.white : Colors.black,
                  ),
                ),
                const SizedBox(height: 24),
                Consumer(
                  builder: (context, ref, child) {
                    final ordersAsync = ref.watch(ordersProvider);
                    final totalOrders = ref.watch(totalOrdersProvider);
                    final totalRevenue = ref.watch(totalRevenueProvider);
                    final pendingOrders = ref.watch(pendingOrdersProvider);

                    return ordersAsync.when(
                      data: (_) {
                        final activeCustomers = ref.watch(
                          activeCustomersProvider,
                        );
                        final width = MediaQuery.of(context).size.width;
                        final crossAxisCount = width < 600 ? 2 : width < 900 ? 3 : 4;
                        final childAspectRatio = width < 600 ? 1.2 : 1.5;

                        return GridView.count(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          crossAxisCount: crossAxisCount,
                          mainAxisSpacing: 16,
                          crossAxisSpacing: 16,
                          childAspectRatio: childAspectRatio,
                          children: [
                            _buildKpiCard(
                              'Total Orders',
                              totalOrders.toString(),
                              Icons.shopping_cart,
                              isDark,
                            ),
                            _buildKpiCard(
                              'Revenue',
                              '₦${totalRevenue.toStringAsFixed(0)}',
                              Icons.attach_money,
                              isDark,
                            ),
                            _buildKpiCard(
                              'Pending',
                              pendingOrders.toString(),
                              Icons.pending_actions,
                              isDark,
                            ),
                            _buildKpiCard(
                              'Active Customers',
                              activeCustomers.toString(),
                              Icons.people,
                              isDark,
                            ),
                          ],
                        );
                      },
                      loading: () => Center(
                        child: CircularProgressIndicator(
                          color: isDark ? Colors.white : Colors.black,
                        ),
                      ),
                      error:
                          (error, stack) => Center(
                            child: Text(
                              'Error loading data: $error',
                              style: const TextStyle(color: Colors.redAccent),
                            ),
                          ),
                    );
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildKpiCard(String title, String value, IconData icon, bool isDark) {
    return GlassContainer(
      padding: const EdgeInsets.all(16.0),
      borderRadius: BorderRadius.circular(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, color: isDark ? const Color(0xFF34D399) : const Color(0xFF059669), size: 28),
          const Spacer(),
          Text(
            value,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: isDark ? Colors.white : Colors.black87,
            ),
          ),
          Text(
            title,
            style: TextStyle(
              color: isDark ? Colors.white70 : Colors.black54,
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
