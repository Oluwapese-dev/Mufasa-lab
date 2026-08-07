import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fl_chart/fl_chart.dart';
import '../providers/inventory_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/app_background.dart';

class AnalyticsScreen extends ConsumerStatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  ConsumerState<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends ConsumerState<AnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    final productsState = ref.watch(productsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Analytics'),
      drawer: const DashboardDrawer(currentRoute: 'analytics'),
      body: AppBackground(
        child: SafeArea(
          child: productsState.when(
            data: (products) {
              int totalUnits = 0;
              double totalValue = 0;
              Map<String, int> categoryCount = {};

              for (var p in products) {
                totalUnits += p.stockQuantity ?? 0;
                totalValue += (p.salePrice ?? 0) * (p.stockQuantity ?? 0);

                final cat = p.category ?? 'Uncategorized';
                categoryCount[cat] =
                    (categoryCount[cat] ?? 0) + (p.stockQuantity ?? 0);
              }

              final List<Color> colors = [
                Colors.blue,
                Colors.green,
                Colors.orange,
                Colors.purple,
                Colors.red,
              ];

              List<PieChartSectionData> pieSections = [];
              int i = 0;
              categoryCount.forEach((key, value) {
                if (value > 0) {
                  pieSections.add(
                    PieChartSectionData(
                      color: colors[i % colors.length],
                      value: value.toDouble(),
                      title: key,
                      radius: 50,
                      titleStyle: const TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  );
                  i++;
                }
              });

              return RefreshIndicator(
                onRefresh: () async {
                  ref.invalidate(productsProvider);
                },
                child: ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: GlassContainer(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Total Value'),
                                const SizedBox(height: 4),
                                Text(
                                  '₦${totalValue.toStringAsFixed(0)}',
                                  style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: GlassContainer(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Total Units'),
                                const SizedBox(height: 4),
                                Text(
                                  '$totalUnits',
                                  style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    const Text(
                      'Inventory Distribution',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    GlassContainer(
                      child: SizedBox(
                        height: 250,
                        child:
                            pieSections.isNotEmpty
                                ? PieChart(
                                  PieChartData(
                                    sections: pieSections,
                                    centerSpaceRadius: 40,
                                    sectionsSpace: 2,
                                  ),
                                )
                                : const Center(child: Text('No data')),
                      ),
                    ),
                    const SizedBox(height: 24),
                    // Monthly turnover chart could be implemented similarly by fetching movements
                  ],
                ),
              );
            },
            loading: () => const Center(child: CircularProgressIndicator()),
            error:
                (err, stack) => Center(
                  child: Text(
                    'Error: $err',
                    style: const TextStyle(color: Colors.red),
                  ),
                ),
          ),
        ),
      ),
    );
  }
}
