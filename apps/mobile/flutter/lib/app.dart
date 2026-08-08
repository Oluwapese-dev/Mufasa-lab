import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'theme/app_theme.dart';
import 'screens/splash_screen.dart';
import 'screens/login_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/orders_screen.dart';
import 'screens/customers_screen.dart';
import 'screens/call_center_screen.dart';
import 'screens/overdue_orders_screen.dart';
import 'screens/abandoned_orders_screen.dart';
import 'screens/scheduled_orders_screen.dart';
import 'screens/warehouse_screen.dart';
import 'screens/partners_screen.dart';
import 'screens/analytics_screen.dart';
import 'screens/audit_logs_screen.dart';
import 'screens/partner_dashboard_screen.dart';
import 'screens/partner_deliveries_screen.dart';
import 'screens/partner_inventory_screen.dart';
import 'screens/partner_wallet_screen.dart';
import 'screens/partner_riders_screen.dart';
import 'screens/staff_management_screen.dart';
import 'screens/settings_screen.dart';
import 'screens/admin_remittances_screen.dart';
import 'providers/theme_provider.dart';
import 'widgets/auth_guard.dart';

class MufasaApp extends ConsumerWidget {
  const MufasaApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeProvider);

    return MaterialApp(
      title: 'Mufasa Lab',
      themeMode: themeMode,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      debugShowCheckedModeBanner: false,
      initialRoute: '/',
      routes: {
        '/': (context) => const SplashScreen(),
        '/login': (context) => const LoginScreen(),
        '/dashboard':
            (context) =>
                const AuthGuard(internalOnly: true, child: DashboardScreen()),
        '/orders':
            (context) =>
                const AuthGuard(internalOnly: true, child: OrdersScreen()),
        '/customers':
            (context) =>
                const AuthGuard(internalOnly: true, child: CustomersScreen()),
        '/call-center':
            (context) =>
                const AuthGuard(internalOnly: true, child: CallCenterScreen()),
        '/overdue':
            (context) => const AuthGuard(
              internalOnly: true,
              child: OverdueOrdersScreen(),
            ),
        '/abandoned':
            (context) => const AuthGuard(
              internalOnly: true,
              child: AbandonedOrdersScreen(),
            ),
        '/scheduled':
            (context) => const AuthGuard(
              internalOnly: true,
              child: ScheduledOrdersScreen(),
            ),
        '/warehouse':
            (context) =>
                const AuthGuard(internalOnly: true, child: WarehouseScreen()),
        '/partners':
            (context) =>
                const AuthGuard(internalOnly: true, child: PartnersScreen()),
        '/analytics':
            (context) =>
                const AuthGuard(internalOnly: true, child: AnalyticsScreen()),
        '/audit_logs':
            (context) =>
                const AuthGuard(internalOnly: true, child: AuditLogsScreen()),
        '/partner_dashboard':
            (context) => const AuthGuard(child: PartnerDashboardScreen()),
        '/my_deliveries':
            (context) => const AuthGuard(child: PartnerDeliveriesScreen()),
        '/partner_warehouse':
            (context) => const AuthGuard(child: PartnerInventoryScreen()),
        '/partner_wallet':
            (context) => const AuthGuard(child: PartnerWalletScreen()),
        '/partner_riders':
            (context) => const AuthGuard(child: PartnerRidersScreen()),
        '/staff_management':
            (context) => const AuthGuard(
              adminOnly: true,
              child: StaffManagementScreen(),
            ),
        '/admin_remittances':
            (context) => const AuthGuard(
              internalOnly: true,
              child: AdminRemittancesScreen(),
            ),
        '/settings':
            (context) =>
                const AuthGuard(adminOnly: true, child: SettingsScreen()),
      },
    );
  }
}
