import '../screens/abandoned_orders_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/theme_provider.dart';
import '../providers/auth_provider.dart';
import '../widgets/glass_container.dart';
import '../screens/login_screen.dart';
import '../screens/dashboard_screen.dart';
import '../screens/orders_screen.dart';
import '../screens/scheduled_orders_screen.dart';
import '../screens/overdue_orders_screen.dart';
import '../screens/customers_screen.dart';
import '../screens/call_center_screen.dart';
import '../screens/warehouse_screen.dart';
import '../screens/analytics_screen.dart';
import '../screens/audit_logs_screen.dart';
import '../screens/partners_screen.dart';

class DashboardDrawer extends ConsumerWidget {
  final String currentRoute;

  const DashboardDrawer({super.key, required this.currentRoute});

  Future<void> _signOut(BuildContext context) async {
    try {
      await Supabase.instance.client.auth.signOut();
      if (context.mounted) {
        Navigator.of(
          context,
        ).pushNamedAndRemoveUntil('/login', (route) => false);
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Error signing out: $e')));
      }
    }
  }

  void _navigateTo(BuildContext context, String routeName, String routePath) {
    if (currentRoute == routeName) {
      Navigator.pop(context); // Just close drawer
      return;
    }
    Navigator.pop(context);
    Navigator.of(context).pushReplacementNamed(routePath);
  }

  Widget _buildSectionHeader(String title, bool isDark) {
    return Padding(
      padding: const EdgeInsets.only(left: 16, top: 24, bottom: 8),
      child: Text(
        title.toUpperCase(),
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.bold,
          letterSpacing: 1.2,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final authProfileAsync = ref.watch(authProfileProvider);
    final authProfile = authProfileAsync.value;
    final role = authProfile?.role?.toUpperCase();
    final isAuthorizedForPartners =
        role == 'SUPER_ADMIN' || role == 'OPERATIONS_MANAGER';
    final isSuperAdmin = role == 'SUPER_ADMIN';
    final isPartner =
        role == 'PARTNER_USER' ||
        role == 'HUB_MANAGER' ||
        authProfile?.logisticsPartnerId != null;
    final isInternal = !isPartner;

    return Drawer(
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
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Image.asset(
                      isDark
                          ? 'assets/logo_white.png'
                          : 'assets/logo_green.png',
                      height: 80,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      Supabase
                              .instance
                              .client
                              .auth
                              .currentSession
                              ?.user
                              .userMetadata?['name']
                              ?.split(' ')[0] ??
                          Supabase
                              .instance
                              .client
                              .auth
                              .currentSession
                              ?.user
                              .email
                              ?.split('@')[0] ??
                          'User',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: EdgeInsets.zero,
                  children: [
                    if (isPartner) ...[
                      _buildSectionHeader('Partner Portal', isDark),
                      ListTile(
                        leading: Icon(
                          Icons.dashboard_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Dashboard',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'partner_dashboard'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'partner_dashboard',
                              '/partner_dashboard',
                            ),
                      ),
                      ListTile(
                        leading: Icon(
                          Icons.local_shipping_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'My Deliveries',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'my_deliveries'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'my_deliveries',
                              '/my_deliveries',
                            ),
                      ),
                      ListTile(
                        leading: Icon(
                          Icons.inventory_2_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Inventory',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'partner_inventory'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'partner_inventory',
                              '/partner_inventory',
                            ),
                      ),
                      ListTile(
                        leading: Icon(
                          Icons.account_balance_wallet_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Wallet',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'partner_wallet'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'partner_wallet',
                              '/partner_wallet',
                            ),
                      ),
                      ListTile(
                        leading: Icon(
                          Icons.motorcycle_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Riders',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'partner_riders'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'partner_riders',
                              '/partner_riders',
                            ),
                      ),
                    ],

                    if (isSuperAdmin) ...[
                      _buildSectionHeader('Administration', isDark),
                      ListTile(
                        leading: Icon(
                          Icons.manage_accounts_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Staff Management',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'staff_management'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'staff_management',
                              '/staff_management',
                            ),
                      ),
                    ],

                    if (isInternal) ...[
                      _buildSectionHeader('Overview', isDark),
                      ListTile(
                        leading: Icon(
                          Icons.space_dashboard_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Dashboard',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'dashboard'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'dashboard', '/dashboard'),
                      ),
                      ListTile(
                        leading: Icon(
                          Icons.analytics_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Analytics',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'analytics'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'analytics', '/analytics'),
                      ),

                      _buildSectionHeader('Sales & Support', isDark),
                    ],
                    if (isInternal) ...[
                      ListTile(
                        leading: Icon(
                          Icons.shopping_bag_outlined,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Orders',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'orders'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap: () => _navigateTo(context, 'orders', '/orders'),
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
                            fontWeight:
                                currentRoute == 'customers'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'customers', '/customers'),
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
                            fontWeight:
                                currentRoute == 'call_center'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'call_center',
                              '/call-center',
                            ),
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
                            fontWeight:
                                currentRoute == 'scheduled'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'scheduled', '/scheduled'),
                      ),

                      _buildSectionHeader('Operations & Logistics', isDark),
                    ],
                    if (isInternal) ...[
                      ListTile(
                        leading: Icon(
                          Icons.inventory_2_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Warehouse',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'warehouse'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'warehouse', '/warehouse'),
                      ),
                      ListTile(
                        leading: const Icon(
                          Icons.warning_amber_rounded,
                          color: Colors.redAccent,
                        ),
                        title: Text(
                          'Overdue Deliveries',
                          style: TextStyle(
                            color: Colors.redAccent,
                            fontWeight:
                                currentRoute == 'overdue'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(context, 'overdue', '/overdue'),
                      ),
                      ListTile(
                        leading: const Icon(
                          Icons.hourglass_empty_rounded,
                          color: Colors.orange,
                        ),
                        title: Text(
                          'Abandoned Orders',
                          style: TextStyle(
                            color: Colors.orange,
                            fontWeight:
                                currentRoute == 'abandoned'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () =>
                                _navigateTo(context, 'abandoned', '/abandoned'),
                      ),
                    ],
                    if (isAuthorizedForPartners)
                      ListTile(
                        leading: Icon(
                          Icons.handshake_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Partners & Hubs',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'partners'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(context, 'partners', '/partners'),
                      ),
                    if (isAuthorizedForPartners)
                      ListTile(
                        leading: Icon(
                          Icons.account_balance_wallet_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Partner Remittances',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'admin_remittances'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'admin_remittances',
                              '/admin_remittances',
                            ),
                      ),

                    if (isAuthorizedForPartners)
                      _buildSectionHeader('System & Admin', isDark),
                    if (isAuthorizedForPartners)
                      ListTile(
                        leading: Icon(
                          Icons.security_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Audit Logs',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'audit_logs'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(
                              context,
                              'audit_logs',
                              '/audit_logs',
                            ),
                      ),
                    if (isSuperAdmin)
                      ListTile(
                        leading: Icon(
                          Icons.settings_rounded,
                          color: Theme.of(context).iconTheme.color,
                        ),
                        title: Text(
                          'Platform Settings',
                          style: TextStyle(
                            color: Theme.of(context).textTheme.bodyLarge?.color,
                            fontWeight:
                                currentRoute == 'settings'
                                    ? FontWeight.bold
                                    : FontWeight.normal,
                          ),
                        ),
                        onTap:
                            () => _navigateTo(context, 'settings', '/settings'),
                      ),
                  ],
                ),
              ),
              Divider(height: 1),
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
                onTap: () => _signOut(context),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
