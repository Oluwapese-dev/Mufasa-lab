import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_analytics_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerDashboardScreen extends ConsumerWidget {
  const PartnerDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final analyticsState = ref.watch(partnerAnalyticsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Partner Dashboard'),
      drawer: const DashboardDrawer(currentRoute: 'partner_dashboard'),
      body: AppBackground(
        child: SafeArea(
          child: RefreshIndicator(
            onRefresh: () async => ref.refresh(partnerAnalyticsProvider),
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              physics: const AlwaysScrollableScrollPhysics(),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Overview',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),

                  analyticsState.when(
                    data:
                        (analytics) =>
                            _AnalyticsDashboard(analytics: analytics),
                    loading:
                        () => const Center(child: CircularProgressIndicator()),
                    error:
                        (e, s) => Center(
                          child: Text(
                            'Error: $e',
                            style: const TextStyle(color: Colors.red),
                          ),
                        ),
                  ),

                  const SizedBox(height: 24),
                  const Text(
                    'Quick Links',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),

                  GridView.count(
                    crossAxisCount: 2,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    mainAxisSpacing: 16,
                    crossAxisSpacing: 16,
                    childAspectRatio: 1.2,
                    children: [
                      _QuickLinkCard(
                        title: 'Deliveries',
                        icon: Icons.local_shipping,
                        color: Colors.blue,
                        onTap:
                            () => Navigator.pushReplacementNamed(
                              context,
                              '/my_deliveries',
                            ),
                      ),
                      _QuickLinkCard(
                        title: 'Inventory',
                        icon: Icons.inventory_2,
                        color: Colors.orange,
                        onTap:
                            () => Navigator.pushReplacementNamed(
                              context,
                              '/partner_inventory',
                            ),
                      ),
                      _QuickLinkCard(
                        title: 'Wallet',
                        icon: Icons.account_balance_wallet,
                        color: Colors.green,
                        onTap:
                            () => Navigator.pushReplacementNamed(
                              context,
                              '/partner_wallet',
                            ),
                      ),
                      _QuickLinkCard(
                        title: 'Riders',
                        icon: Icons.motorcycle,
                        color: Colors.purple,
                        onTap:
                            () => Navigator.pushReplacementNamed(
                              context,
                              '/partner_riders',
                            ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _AnalyticsDashboard extends StatelessWidget {
  final PartnerAnalytics analytics;
  const _AnalyticsDashboard({required this.analytics});

  @override
  Widget build(BuildContext context) {
    return GlassContainer(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            Row(
              children: [
                Expanded(
                  child: _StatBox(
                    label: 'Success Rate',
                    value: '${analytics.successRate.toStringAsFixed(1)}%',
                    icon: Icons.check_circle,
                    color: Colors.greenAccent,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _StatBox(
                    label: 'Failed/Return',
                    value: '${analytics.totalFailed}',
                    icon: Icons.cancel,
                    color: Colors.redAccent,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.black26,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Est. Earnings', style: TextStyle(fontSize: 16)),
                  Text(
                    '₦${analytics.estimatedEarnings.toStringAsFixed(0)}',
                    style: const TextStyle(
                      color: Colors.greenAccent,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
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
}

class _StatBox extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color color;

  const _StatBox({
    required this.label,
    required this.value,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.black26,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(
            value,
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 4),
          Text(label, style: const TextStyle(fontSize: 12)),
        ],
      ),
    );
  }
}

class _QuickLinkCard extends StatelessWidget {
  final String title;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const _QuickLinkCard({
    required this.title,
    required this.icon,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: GlassContainer(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.2),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: color, size: 32),
              ),
              const SizedBox(height: 12),
              Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
            ],
          ),
        ),
      ),
    );
  }
}
