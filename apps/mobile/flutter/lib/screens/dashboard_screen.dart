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
      appBar: AppBar(
        iconTheme: IconThemeData(color: isDark ? Colors.white : Colors.black),
        title: Text(
          'Mufasa Dashboard',
          style: TextStyle(color: isDark ? Colors.white : Colors.black, fontWeight: FontWeight.bold),
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: Icon(isDark ? Icons.light_mode : Icons.dark_mode),
            color: isDark ? Colors.white : Colors.black,
            onPressed: () {
              ref.read(themeProvider.notifier).toggle();
            },
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            color: isDark ? Colors.white : Colors.black,
            onPressed: _signOut,
          ),
        ],
      ),
      drawer: Drawer(
        backgroundColor: Colors.transparent,
        child: GlassContainer(
          borderRadius: BorderRadius.zero,
          child: SafeArea(
            child: Column(
              children: [
                DrawerHeader(
                  decoration: const BoxDecoration(
                    border: Border(bottom: BorderSide(color: Colors.white24)),
                  ),
                  child: Center(
                    child: Image.asset(
                      isDark
                          ? 'assets/logo_white.png'
                          : 'assets/logo_green.png',
                      height: 150,
                    ),
                  ),
                ),
                ListTile(
                  leading: Icon(
                    Icons.space_dashboard_rounded,
                    color: Theme.of(context).iconTheme.color,
                  ),
                  title: Text(
                    'Dashboard',
                    style: TextStyle(
                      color: Theme.of(context).textTheme.bodyLarge?.color,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  onTap: () => Navigator.pop(context),
                ),
                ListTile(
                  leading: Icon(
                    Icons.shopping_bag_outlined,
                    color: Theme.of(context).iconTheme.color,
                  ),
                  title: Text(
                    'Orders',
                    style: TextStyle(
                      color: Theme.of(context).textTheme.bodyLarge?.color,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const OrdersScreen()),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.phone_in_talk_rounded,
                    color: Theme.of(context).iconTheme.color,
                  ),
                  title: Text(
                    'Call Center',
                    style: TextStyle(
                      color: Theme.of(context).textTheme.bodyLarge?.color,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const CallCenterScreen(),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.event_note_rounded,
                    color: Theme.of(context).iconTheme.color,
                  ),
                  title: Text(
                    'Scheduled Orders',
                    style: TextStyle(
                      color: Theme.of(context).textTheme.bodyLarge?.color,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const ScheduledOrdersScreen(),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.warning_amber_rounded,
                    color: Colors.redAccent,
                  ),
                  title: const Text(
                    'Overdue Deliveries',
                    style: TextStyle(color: Colors.redAccent),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const OverdueOrdersScreen(),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.people_outline_rounded,
                    color: Theme.of(context).iconTheme.color,
                  ),
                  title: Text(
                    'Customers',
                    style: TextStyle(
                      color: Theme.of(context).textTheme.bodyLarge?.color,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const CustomersScreen(),
                      ),
                    );
                  },
                ),
                const Spacer(),
                ListTile(
                  leading: const Icon(
                    Icons.logout_rounded,
                    color: Colors.redAccent,
                  ),
                  title: const Text(
                    'Logout',
                    style: TextStyle(
                      color: Colors.redAccent,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  onTap: _signOut,
                ),
                const SizedBox(height: 16),
              ],
            ),
          ),
        ),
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
                        return GridView.count(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          crossAxisCount: 2,
                          mainAxisSpacing: 16,
                          crossAxisSpacing: 16,
                          childAspectRatio: 1.2,
                          children: [
                            _buildKpiCard(
                              'Total Orders',
                              totalOrders.toString(),
                              Icons.shopping_cart,
                            ),
                            _buildKpiCard(
                              'Revenue',
                              '₦${totalRevenue.toStringAsFixed(0)}',
                              Icons.attach_money,
                            ),
                            _buildKpiCard(
                              'Pending',
                              pendingOrders.toString(),
                              Icons.pending_actions,
                            ),
                            _buildKpiCard(
                              'Active Customers',
                              activeCustomers.toString(),
                              Icons.people,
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

  Widget _buildKpiCard(String title, String value, IconData icon) {
    return GlassContainer(
      padding: const EdgeInsets.all(16.0),
      borderRadius: BorderRadius.circular(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, color: const Color(0xFF10B981), size: 28),
          const Spacer(),
          Text(
            value,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: Theme.of(context).textTheme.bodyLarge?.color,
            ),
          ),
          Text(
            title,
            style: TextStyle(
              color: Theme.of(
                context,
              ).textTheme.bodyMedium?.color?.withOpacity(0.7),
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }
}
