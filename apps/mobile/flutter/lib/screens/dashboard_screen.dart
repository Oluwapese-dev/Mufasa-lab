import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import 'login_screen.dart';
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
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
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
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'KPI Overview',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    ),
                    Consumer(
                      builder: (context, ref, _) {
                        final currentFilter = ref.watch(analyticsFilterProvider);
                        return DropdownButton<String>(
                          value: currentFilter,
                          dropdownColor: Theme.of(context).cardColor,
                          underline: const SizedBox(),
                          items: ['7 Days', '14 Days', '1 Month', '6 Months', '1 Year', 'Overall']
                              .map((f) => DropdownMenuItem(value: f, child: Text(f, style: const TextStyle(color: Colors.white))))
                              .toList(),
                          onChanged: (val) {
                            if (val != null) {
                              ref.read(analyticsFilterProvider.notifier).setFilter(val);
                            }
                          },
                        );
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Consumer(
                  builder: (context, ref, child) {
                    final ordersAsync = ref.watch(ordersProvider);
                    final totalOrders = ref.watch(totalOrdersProvider);
                    final totalRevenue = ref.watch(totalRevenueProvider);
                    final pendingOrders = ref.watch(pendingOrdersProvider);

                    return ordersAsync.when(
                      data: (_) {
                        final width = MediaQuery.of(context).size.width;
                        final crossAxisCount = width < 600 ? 2 : width < 900 ? 3 : 4;
                        final childAspectRatio = width < 600 ? 1.2 : 1.5;

                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            GridView.count(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              crossAxisCount: crossAxisCount,
                              mainAxisSpacing: 16,
                              crossAxisSpacing: 16,
                              childAspectRatio: childAspectRatio,
                              children: [
                                _buildKpiCard('Total Orders', totalOrders.toString(), Icons.shopping_cart, isDark, subtitle: 'All Time'),
                                _buildKpiCard('Total Revenue', '₦${NumberFormat.compact().format(totalRevenue)}', Icons.attach_money, isDark, subtitle: 'All Time'),
                                _buildKpiCard('Pending', pendingOrders.toString(), Icons.pending_actions, isDark, subtitle: 'Active'),
                                _buildKpiCard('Delivered', ref.watch(deliveredOrdersProvider).toString(), Icons.check_circle_outline_rounded, isDark, subtitle: 'All Time'),
                              ],
                            ),
                            const SizedBox(height: 32),
                            Consumer(
                              builder: (context, ref, _) {
                                final filter = ref.watch(analyticsFilterProvider);
                                return Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Earnings Trend', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                                    Text('Showing delivered orders — $filter', style: const TextStyle(fontSize: 12, color: Colors.white54)),
                                  ],
                                );
                              },
                            ),
                            const SizedBox(height: 16),
                            GlassContainer(
                              padding: const EdgeInsets.all(16),
                              child: SizedBox(
                                height: 250,
                                child: _buildRevenueLineChart(ref),
                              ),
                            ),
                            const SizedBox(height: 32),
                            const Text('Order Status Distribution', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 16),
                            GlassContainer(
                              padding: const EdgeInsets.all(16),
                              child: SizedBox(
                                height: 280,
                                child: _buildStatusPieChart(ref, isDark),
                              ),
                            ),
                            const SizedBox(height: 32),
                          ],
                        );
                      },
                      loading: () => const Center(child: CircularProgressIndicator()),
                      error: (error, stack) => Center(
                        child: Text('Error loading data: $error', style: const TextStyle(color: Colors.redAccent)),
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

  Widget _buildRevenueLineChart(WidgetRef ref) {
    final dailyRevenue = ref.watch(dailyRevenueProvider);
    final filter = ref.watch(analyticsFilterProvider);
    if (dailyRevenue.isEmpty) return const Center(child: Text('No data'));

    final sortedKeys = dailyRevenue.keys.toList()..sort();
    final spots = <FlSpot>[];
    double maxRevenue = 0;

    for (int i = 0; i < sortedKeys.length; i++) {
      final val = dailyRevenue[sortedKeys[i]]!;
      if (val > maxRevenue) maxRevenue = val;
      spots.add(FlSpot(i.toDouble(), val));
    }

    if (maxRevenue == 0) maxRevenue = 1000;

    final isMonthly = filter == '6 Months' || filter == '1 Year' || filter == 'Overall';
    final dateFormat = isMonthly ? DateFormat('MMM yy') : DateFormat('MM/dd');
    // Only show max ~7 labels to avoid crowding
    final labelInterval = (sortedKeys.length / 6).ceilToDouble().clamp(1.0, double.infinity);

    return LineChart(
      LineChartData(
        lineTouchData: LineTouchData(
          touchTooltipData: LineTouchTooltipData(
            getTooltipItems: (touchedSpots) {
              return touchedSpots.map((spot) {
                final idx = spot.x.toInt();
                final date = idx >= 0 && idx < sortedKeys.length ? sortedKeys[idx] : null;
                final dateLabel = date != null ? dateFormat.format(date) : '';
                return LineTooltipItem(
                  '$dateLabel\n₦${NumberFormat.compact().format(spot.y)}',
                  const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
                );
              }).toList();
            },
          ),
        ),
        gridData: FlGridData(
          show: true,
          drawVerticalLine: false,
          horizontalInterval: maxRevenue > 0 ? maxRevenue / 4 : 1,
          getDrawingHorizontalLine: (value) => FlLine(color: Colors.white10, strokeWidth: 1),
        ),
        titlesData: FlTitlesData(
          show: true,
          rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          leftTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              reservedSize: 48,
              getTitlesWidget: (value, meta) {
                if (value == 0) return const SizedBox.shrink();
                return Padding(
                  padding: const EdgeInsets.only(right: 8.0),
                  child: Text(
                    '₦${NumberFormat.compact().format(value)}',
                    style: const TextStyle(fontSize: 9, color: Colors.white54),
                  ),
                );
              },
            ),
          ),
          bottomTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              reservedSize: 30,
              interval: labelInterval,
              getTitlesWidget: (value, meta) {
                final int index = value.toInt();
                if (index < 0 || index >= sortedKeys.length) return const SizedBox.shrink();
                if (value % labelInterval != 0 && index != 0 && index != sortedKeys.length - 1) {
                  return const SizedBox.shrink();
                }
                final date = sortedKeys[index];
                return Padding(
                  padding: const EdgeInsets.only(top: 8.0),
                  child: Text(
                    dateFormat.format(date),
                    style: const TextStyle(fontSize: 9, color: Colors.white54),
                  ),
                );
              },
            ),
          ),
        ),
        borderData: FlBorderData(show: false),
        minX: 0,
        maxX: (sortedKeys.length - 1).toDouble(),
        minY: 0,
        maxY: maxRevenue * 1.2,
        lineBarsData: [
          LineChartBarData(
            spots: spots,
            isCurved: true,
            gradient: const LinearGradient(
              colors: [Color(0xFF3B82F6), Color(0xFF8B5CF6)],
            ),
            barWidth: 3,
            isStrokeCapRound: true,
            dotData: FlDotData(
              show: true,
              getDotPainter: (spot, percent, bar, index) => FlDotCirclePainter(
                radius: 4,
                color: const Color(0xFF8B5CF6),
                strokeWidth: 2,
                strokeColor: Colors.white,
              ),
            ),
            belowBarData: BarAreaData(
              show: true,
              gradient: LinearGradient(
                colors: [
                  const Color(0xFF3B82F6).withOpacity(0.35),
                  const Color(0xFF8B5CF6).withOpacity(0.05),
                ],
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusPieChart(WidgetRef ref, bool isDark) {
    final statusDist = ref.watch(orderStatusDistributionProvider);
    if (statusDist.isEmpty) return const Center(child: Text('No data'));

    int total = statusDist.values.fold(0, (sum, val) => sum + val);
    if (total == 0) return const Center(child: Text('No orders yet', style: TextStyle()));

    final List<Color> colors = [
      Colors.blue,
      Colors.orange,
      Colors.green,
      Colors.red,
      Colors.purple,
    ];

    List<PieChartSectionData> sections = [];
    List<Widget> legendItems = [];
    int i = 0;
    statusDist.forEach((status, count) {
      if (count > 0) {
        final percentage = (count / total * 100).toStringAsFixed(1);
        final color = colors[i % colors.length];
        sections.add(
          PieChartSectionData(
            color: color,
            value: count.toDouble(),
            title: '$percentage%',
            radius: 50,
            titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
          ),
        );
        legendItems.add(
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(width: 12, height: 12, color: color),
              const SizedBox(width: 4),
              Text('$status ($count)', style: const TextStyle(fontSize: 12)),
            ],
          )
        );
        i++;
      }
    });

    return Column(
      children: [
        Expanded(
          child: PieChart(
            PieChartData(
              pieTouchData: PieTouchData(touchCallback: (FlTouchEvent event, pieTouchResponse) {}),
              borderData: FlBorderData(show: false),
              sectionsSpace: 2,
              centerSpaceRadius: 40,
              sections: sections,
            ),
          ),
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 16,
          runSpacing: 8,
          alignment: WrapAlignment.center,
          children: legendItems,
        ),
      ],
    );
  }

  Widget _buildKpiCard(String title, String value, IconData icon, bool isDark, {String? subtitle}) {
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
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 2),
          Text(
            title,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500),
          ),
          if (subtitle != null)
            Text(
              subtitle,
              style: const TextStyle(fontSize: 10, color: Colors.white38),
            ),
        ],
      ),
    );
  }
}
