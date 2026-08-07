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
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Executive Analytics',
                          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 2),
                        Consumer(
                          builder: (context, ref, _) {
                            final filter = ref.watch(analyticsFilterProvider);
                            return Text(
                              'Filter: $filter',
                              style: const TextStyle(fontSize: 12, color: Colors.white54),
                            );
                          },
                        ),
                      ],
                    ),
                    Consumer(
                      builder: (context, ref, _) {
                        final currentFilter = ref.watch(analyticsFilterProvider);
                        return Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                          decoration: BoxDecoration(
                            color: Colors.white.withOpacity(0.08),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.white12),
                          ),
                          child: DropdownButtonHideUnderline(
                            child: DropdownButton<String>(
                              value: currentFilter,
                              dropdownColor: const Color(0xFF1E293B),
                              icon: const Icon(Icons.arrow_drop_down, color: Colors.white70),
                              items: ['7 Days', '14 Days', '1 Month', '6 Months', '1 Year', 'Overall']
                                  .map((f) => DropdownMenuItem(
                                        value: f,
                                        child: Text(f, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600)),
                                      ))
                                  .toList(),
                              onChanged: (val) {
                                if (val != null) {
                                  ref.read(analyticsFilterProvider.notifier).setFilter(val);
                                }
                              },
                            ),
                          ),
                        );
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Consumer(
                  builder: (context, ref, child) {
                    final ordersAsync = ref.watch(ordersProvider);
                    final filter = ref.watch(analyticsFilterProvider);
                    
                    final filteredOrdersCount = ref.watch(filteredTotalOrdersProvider);
                    final filteredDeliveredRevenue = ref.watch(filteredDeliveredRevenueProvider);
                    final filteredPending = ref.watch(filteredPendingOrdersProvider);
                    final filteredDelivered = ref.watch(filteredDeliveredOrdersProvider);
                    final successRate = ref.watch(filteredSuccessRateProvider);
                    
                    final allTimeRevenue = ref.watch(totalDeliveredRevenueProvider);
                    final allTimeOrders = ref.watch(totalOrdersProvider);

                    return ordersAsync.when(
                      data: (_) {
                        final width = MediaQuery.of(context).size.width;
                        final crossAxisCount = width < 600 ? 2 : width < 900 ? 3 : 4;
                        final childAspectRatio = width < 600 ? 1.15 : 1.45;
                        final rangeLabel = filter == 'Overall' ? 'All Time' : filter;

                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            GridView.count(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              crossAxisCount: crossAxisCount,
                              mainAxisSpacing: 12,
                              crossAxisSpacing: 12,
                              childAspectRatio: childAspectRatio,
                              children: [
                                _buildKpiCard(
                                  'Delivered Earnings',
                                  '₦${NumberFormat('#,##0').format(filteredDeliveredRevenue)}',
                                  Icons.account_balance_wallet_rounded,
                                  const Color(0xFF10B981),
                                  isDark,
                                  subtitle: rangeLabel,
                                ),
                                _buildKpiCard(
                                  'Total Orders',
                                  filteredOrdersCount.toString(),
                                  Icons.shopping_bag_outlined,
                                  const Color(0xFF3B82F6),
                                  isDark,
                                  subtitle: rangeLabel,
                                ),
                                _buildKpiCard(
                                  'Delivered Orders',
                                  filteredDelivered.toString(),
                                  Icons.check_circle_rounded,
                                  const Color(0xFF06B6D4),
                                  isDark,
                                  subtitle: '${successRate.toStringAsFixed(0)}% delivery rate',
                                ),
                                _buildKpiCard(
                                  'Pending Orders',
                                  filteredPending.toString(),
                                  Icons.pending_actions_rounded,
                                  const Color(0xFFF59E0B),
                                  isDark,
                                  subtitle: 'Active / in pipeline',
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            // All-time baseline banner
                            GlassContainer(
                              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                              borderRadius: BorderRadius.circular(14),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Row(
                                    children: [
                                      const Icon(Icons.all_inclusive_rounded, color: Color(0xFF34D399), size: 18),
                                      const SizedBox(width: 8),
                                      Text(
                                        'All-Time Delivered Earnings: ₦${NumberFormat('#,##0').format(allTimeRevenue)}',
                                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white70),
                                      ),
                                    ],
                                  ),
                                  Text(
                                    'Total: $allTimeOrders orders',
                                    style: const TextStyle(fontSize: 12, color: Colors.white38),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 28),
                            Consumer(
                              builder: (context, ref, _) {
                                final currentFilter = ref.watch(analyticsFilterProvider);
                                return Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text('Delivered Earnings Trend', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                    const SizedBox(height: 2),
                                    Text('Delivered revenue breakdown over $currentFilter', style: const TextStyle(fontSize: 12, color: Colors.white54)),
                                  ],
                                );
                              },
                            ),
                            const SizedBox(height: 14),
                            GlassContainer(
                              padding: const EdgeInsets.all(16),
                              borderRadius: BorderRadius.circular(20),
                              child: SizedBox(
                                height: 260,
                                child: _buildRevenueLineChart(ref),
                              ),
                            ),
                            const SizedBox(height: 28),
                            const Text('Order Pipeline Distribution', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 2),
                            const Text('Status distribution for selected period', style: TextStyle(fontSize: 12, color: Colors.white54)),
                            const SizedBox(height: 14),
                            GlassContainer(
                              padding: const EdgeInsets.all(16),
                              borderRadius: BorderRadius.circular(20),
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
    if (dailyRevenue.isEmpty) return const Center(child: Text('No data recorded'));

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
    final labelInterval = (sortedKeys.length / 6).ceilToDouble().clamp(1.0, double.infinity);
    final double maxXVal = sortedKeys.length > 1 ? (sortedKeys.length - 1).toDouble() : 1.0;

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
                  '$dateLabel\n₦${NumberFormat('#,##0').format(spot.y)}',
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
              reservedSize: 52,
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
        maxX: maxXVal,
        minY: 0,
        maxY: maxRevenue * 1.25,
        lineBarsData: [
          LineChartBarData(
            spots: spots,
            isCurved: sortedKeys.length > 2,
            gradient: const LinearGradient(
              colors: [Color(0xFF10B981), Color(0xFF3B82F6)],
            ),
            barWidth: 3,
            isStrokeCapRound: true,
            dotData: FlDotData(
              show: true,
              getDotPainter: (spot, percent, bar, index) => FlDotCirclePainter(
                radius: 4,
                color: const Color(0xFF10B981),
                strokeWidth: 2,
                strokeColor: Colors.white,
              ),
            ),
            belowBarData: BarAreaData(
              show: true,
              gradient: LinearGradient(
                colors: [
                  const Color(0xFF10B981).withOpacity(0.3),
                  const Color(0xFF3B82F6).withOpacity(0.02),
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
    if (total == 0) return const Center(child: Text('No orders in this period', style: TextStyle(color: Colors.white54)));

    final Map<String, Color> statusColors = {
      'DELIVERED': const Color(0xFF10B981),
      'PENDING': const Color(0xFFF59E0B),
      'NEW': const Color(0xFF3B82F6),
      'CANCELLED': const Color(0xFFEF4444),
      'IN_TRANSIT': const Color(0xFF8B5CF6),
      'SCHEDULED': const Color(0xFF06B6D4),
    };

    List<PieChartSectionData> sections = [];
    List<Widget> legendItems = [];
    int i = 0;
    statusDist.forEach((status, count) {
      if (count > 0) {
        final percentage = (count / total * 100).toStringAsFixed(1);
        final color = statusColors[status] ?? Colors.primaries[i % Colors.primaries.length];
        sections.add(
          PieChartSectionData(
            color: color,
            value: count.toDouble(),
            title: '$percentage%',
            radius: 48,
            titleStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
          ),
        );
        legendItems.add(
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: color.withOpacity(0.12),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: color.withOpacity(0.3)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
                const SizedBox(width: 6),
                Text('$status: $count', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: color)),
              ],
            ),
          ),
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
              sectionsSpace: 3,
              centerSpaceRadius: 42,
              sections: sections,
            ),
          ),
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          alignment: WrapAlignment.center,
          children: legendItems,
        ),
      ],
    );
  }

  Widget _buildKpiCard(String title, String value, IconData icon, Color accentColor, bool isDark, {String? subtitle}) {
    return GlassContainer(
      padding: const EdgeInsets.all(16.0),
      borderRadius: BorderRadius.circular(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: accentColor.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: accentColor, size: 20),
              ),
              if (subtitle != null)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.06),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    subtitle,
                    style: const TextStyle(fontSize: 9, color: Colors.white60, fontWeight: FontWeight.w500),
                  ),
                ),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, letterSpacing: -0.5),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 2),
              Text(
                title,
                style: const TextStyle(fontSize: 12, color: Colors.white70, fontWeight: FontWeight.w500),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
