import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_deliveries_provider.dart';
import '../providers/partner_riders_provider.dart';
import '../models/order.dart';
import '../theme/app_theme.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/auth_provider.dart';

import 'package:font_awesome_flutter/font_awesome_flutter.dart';

class SearchQueryNotifier extends Notifier<String> {
  @override
  String build() => '';
  void update(String q) => state = q;
}

final _searchQueryProvider = NotifierProvider<SearchQueryNotifier, String>(
  SearchQueryNotifier.new,
);

class StatusFilterNotifier extends Notifier<String> {
  @override
  String build() => 'All';
  void update(String f) => state = f;
}

final _statusFilterProvider = NotifierProvider<StatusFilterNotifier, String>(
  StatusFilterNotifier.new,
);

class PartnerDeliveriesScreen extends ConsumerWidget {
  const PartnerDeliveriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final partnerId = ModalRoute.of(context)?.settings.arguments as String?;
    final deliveriesState = ref.watch(partnerDeliveriesProvider(partnerId));
    final searchQuery = ref.watch(_searchQueryProvider);
    final statusFilter = ref.watch(_statusFilterProvider);
    final theme = Theme.of(context);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'My Deliveries'),
      drawer: const DashboardDrawer(currentRoute: 'my_deliveries'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16.0),
                child: GlassContainer(
                  child: Padding(
                    padding: const EdgeInsets.all(12.0),
                    child: LayoutBuilder(
                      builder: (context, constraints) {
                        final searchField = TextField(
                          decoration: InputDecoration(
                            hintText: 'Search by Order ID, Name or Phone...',
                            hintStyle: const TextStyle(),
                            prefixIcon: const Icon(Icons.search),
                            filled: true,
                            fillColor: Colors.white10,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(8),
                              borderSide: BorderSide.none,
                            ),
                          ),
                          onChanged:
                              (val) => ref
                                  .read(_searchQueryProvider.notifier)
                                  .update(val),
                        );

                        final filterChips = Wrap(
                          spacing: 8.0,
                          runSpacing: 8.0,
                          children:
                              [
                                'All',
                                'Pending',
                                'Accepted',
                                'In Transit',
                                'Completed',
                                'Pending Remit',
                                'In Batch',
                                'Remitted',
                              ].map((filter) {
                                final isSelected = statusFilter == filter;
                                return ChoiceChip(
                                  label: Text(
                                    filter,
                                    style: TextStyle(
                                      color:
                                          isSelected
                                              ? Colors.white
                                              : Colors.white70,
                                    ),
                                  ),
                                  selected: isSelected,
                                  selectedColor: Colors.green,
                                  backgroundColor: Colors.white10,
                                  onSelected: (val) {
                                    if (val)
                                      ref
                                          .read(_statusFilterProvider.notifier)
                                          .update(filter);
                                  },
                                );
                              }).toList(),
                        );

                        if (constraints.maxWidth > 800) {
                          // Desktop/Tablet landscape view
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(flex: 2, child: searchField),
                              const SizedBox(width: 24),
                              Expanded(flex: 3, child: filterChips),
                            ],
                          );
                        } else {
                          // Mobile/Tablet portrait view
                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              searchField,
                              const SizedBox(height: 12),
                              filterChips,
                            ],
                          );
                        }
                      },
                    ),
                  ),
                ),
              ),
              Expanded(
                child: deliveriesState.when(
                  data: (orders) {
                    var filteredOrders =
                        orders.where((order) {
                          // Apply Status Filter
                          if (statusFilter != 'All') {
                            if (statusFilter == 'Pending' &&
                                order.status != 'ASSIGNED_TO_PARTNER' &&
                                order.status != 'ASSIGNED' &&
                                order.status != 'CONFIRMED')
                              return false;
                            if (statusFilter == 'Accepted' &&
                                order.status != 'ACCEPTED_BY_PARTNER')
                              return false;
                            if (statusFilter == 'In Transit' &&
                                order.status != 'OUT_FOR_DELIVERY')
                              return false;
                            if (statusFilter == 'Completed' &&
                                order.status != 'DELIVERED' &&
                                order.status != 'FAILED_DELIVERY')
                              return false;
                            if (statusFilter == 'Pending Remit' &&
                                (order.status != 'DELIVERED' ||
                                    order.remittanceStatus != 'PENDING'))
                              return false;
                            if (statusFilter == 'In Batch' &&
                                (order.status != 'DELIVERED' ||
                                    order.remittanceStatus != 'IN_BATCH'))
                              return false;
                            if (statusFilter == 'Remitted' &&
                                (order.status != 'DELIVERED' ||
                                    order.remittanceStatus != 'REMITTED'))
                              return false;
                          }

                          // Apply Search Query
                          if (searchQuery.isNotEmpty) {
                            final query = searchQuery.toLowerCase();
                            final matchesId = order.id.toLowerCase().contains(
                              query,
                            );
                            final matchesName =
                                order.customer?.fullName.toLowerCase().contains(
                                  query,
                                ) ??
                                false;
                            final matchesPhone =
                                order.customer?.phone?.toLowerCase().contains(
                                  query,
                                ) ??
                                false;
                            if (!matchesId && !matchesName && !matchesPhone)
                              return false;
                          }

                          return true;
                        }).toList();

                    if (filteredOrders.isEmpty) {
                      return const Center(
                        child: Text('No deliveries match your search/filters'),
                      );
                    }

                    return RefreshIndicator(
                      onRefresh:
                          () async =>
                              ref.refresh(partnerDeliveriesProvider(partnerId)),
                      child: ListView.builder(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        itemCount: filteredOrders.length,
                        itemBuilder: (context, index) {
                          final order = filteredOrders[index];
                          return _DeliveryCard(
                            order: order,
                            selectedPartnerId: partnerId,
                          );
                        },
                      ),
                    );
                  },
                  loading:
                      () => const Center(child: CircularProgressIndicator()),
                  error:
                      (err, stack) => Center(
                        child: Text(
                          'Error: $err',
                          style: const TextStyle(color: Colors.red),
                        ),
                      ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DeliveryCard extends ConsumerWidget {
  final Order order;
  final String? selectedPartnerId;
  const _DeliveryCard({required this.order, this.selectedPartnerId});

  void _updateStatus(
    BuildContext context,
    WidgetRef ref,
    String newStatus, {
    String? reason,
  }) async {
    try {
      await ref
          .read(deliveryActionsProvider.notifier)
          .updateDeliveryStatus(order.id, newStatus, reason);
      if (context.mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Order marked as $newStatus')));
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  void _showAcceptWithFeeDialog(BuildContext context, WidgetRef ref) {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: Colors.white24, width: 1),
            ),
            title: const Text('Enter Delivery Fee'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text(
                  'Please enter the agreed delivery fee for this location. This amount will be credited to your wallet upon successful delivery.',
                  style: TextStyle(fontSize: 13),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: controller,
                  keyboardType: TextInputType.number,

                  decoration: InputDecoration(
                    labelText: 'Delivery Fee (₦)',
                    labelStyle: const TextStyle(),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: Colors.white24),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: Colors.greenAccent),
                    ),
                    filled: true,
                    fillColor: Colors.white10,
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
              ElevatedButton(
                onPressed: () async {
                  final feeStr = controller.text.trim();
                  if (feeStr.isEmpty) return;
                  final fee = double.tryParse(feeStr);
                  if (fee == null || fee < 0) return;

                  Navigator.pop(ctx);
                  try {
                    await ref
                        .read(deliveryActionsProvider.notifier)
                        .acceptOrderWithFee(order.id, fee);
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Order accepted with delivery fee.'),
                          backgroundColor: Colors.green,
                        ),
                      );
                    }
                  } catch (e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('Error: $e'),
                          backgroundColor: Colors.red,
                        ),
                      );
                    }
                  }
                },
                style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
                child: const Text('Confirm Acceptance'),
              ),
            ],
          ),
    );
  }

  void _showFailureDialog(BuildContext context, WidgetRef ref) {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Report Failure'),
            content: TextField(
              controller: controller,
              decoration: const InputDecoration(
                labelText: 'Reason for failure',
              ),
              maxLines: 3,
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
              ElevatedButton(
                onPressed: () {
                  Navigator.pop(ctx);
                  _updateStatus(
                    context,
                    ref,
                    'FAILED_DELIVERY',
                    reason: controller.text,
                  );
                },
                style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
                child: const Text('Submit'),
              ),
            ],
          ),
    );
  }

  void _showReassignDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Reassign Order'),
            content: FutureBuilder(
              future: Supabase.instance.client
                  .from('logistics_partners')
                  .select('id, company_name')
                  .eq('status', 'ACTIVE'),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const SizedBox(
                    height: 50,
                    child: Center(child: CircularProgressIndicator()),
                  );
                }
                if (!snapshot.hasData || (snapshot.data as List).isEmpty) {
                  return const Text('No active partners found.');
                }
                final partners = snapshot.data as List;
                return DropdownButtonFormField<String>(
                  decoration: const InputDecoration(
                    labelText: 'Select Partner',
                  ),
                  dropdownColor: Theme.of(context).cardColor,
                  items:
                      partners
                          .map(
                            (p) => DropdownMenuItem<String>(
                              value: p['id'].toString(),
                              child: Text(p['company_name'].toString()),
                            ),
                          )
                          .toList(),
                  onChanged: (val) async {
                    if (val != null) {
                      Navigator.pop(ctx);
                      try {
                        await ref
                            .read(deliveryActionsProvider.notifier)
                            .reassignOrder(order.id, val);
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Order reassigned.'),
                              backgroundColor: Colors.green,
                            ),
                          );
                        }
                      } catch (e) {
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Error: $e'),
                              backgroundColor: Colors.red,
                            ),
                          );
                        }
                      }
                    }
                  },
                );
              },
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
            ],
          ),
    );
  }

  void _showAssignRiderDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Assign to Rider'),
            content: FutureBuilder(
              future: Supabase.instance.client
                  .from('riders')
                  .select('id, name')
                  .eq(
                    'partner_id',
                    Supabase.instance.client.auth.currentUser!.id,
                  )
                  .eq('status', 'ACTIVE'),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const SizedBox(
                    height: 50,
                    child: Center(child: CircularProgressIndicator()),
                  );
                }
                if (!snapshot.hasData || (snapshot.data as List).isEmpty) {
                  return const Text(
                    'No active riders found. Add riders in the Riders Hub.',
                  );
                }
                final riders = snapshot.data as List;
                return DropdownButtonFormField<String>(
                  decoration: const InputDecoration(labelText: 'Select Rider'),
                  dropdownColor: Theme.of(context).cardColor,
                  items:
                      riders
                          .map(
                            (r) => DropdownMenuItem<String>(
                              value: r['id'].toString(),
                              child: Text(r['name'].toString()),
                            ),
                          )
                          .toList(),
                  onChanged: (val) async {
                    if (val != null) {
                      Navigator.pop(ctx);
                      try {
                        await ref
                            .read(riderActionProvider.notifier)
                            .assignOrderToRider(order.id, val);
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Rider assigned successfully.'),
                              backgroundColor: Colors.green,
                            ),
                          );
                          // We should also refresh deliveries
                          final pId =
                              ref
                                  .read(authProfileProvider)
                                  .asData
                                  ?.value
                                  .logisticsPartnerId;
                          ref.refresh(partnerDeliveriesProvider(pId));
                        }
                      } catch (e) {
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Error: $e'),
                              backgroundColor: Colors.red,
                            ),
                          );
                        }
                      }
                    }
                  },
                );
              },
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
            ],
          ),
    );
  }

  Future<String?> _getLastActionAuthor() async {
    try {
      final res =
          await Supabase.instance.client
              .from('audit_logs')
              .select('user_email')
              .eq('entity', 'Order ${order.id}')
              .order('created_at', ascending: false)
              .limit(1)
              .maybeSingle();

      if (res != null && res['user_email'] != null) {
        return res['user_email'] as String;
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isWorking = ref.watch(deliveryActionsProvider);
    final authProfile = ref.watch(authProfileProvider).asData?.value;
    final isOpsManager =
        authProfile?.role == 'SUPER_ADMIN' ||
        authProfile?.role == 'OPERATIONS_MANAGER';

    Color statusColor;
    switch (order.status) {
      case 'DELIVERED':
        statusColor = Colors.green;
        break;
      case 'FAILED_DELIVERY':
        statusColor = Colors.red;
        break;
      case 'ASSIGNED_TO_PARTNER':
      case 'ASSIGNED':
        statusColor = Colors.orange;
        break;
      case 'OUT_FOR_DELIVERY':
        statusColor = Colors.blue;
        break;
      default:
        statusColor = Colors.grey;
    }

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassContainer(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Order #${order.id.substring(0, 8).toUpperCase()}',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: statusColor.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: statusColor),
                        ),
                        child: Text(
                          order.status ?? 'UNKNOWN',
                          style: TextStyle(
                            color: statusColor,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      if (order.status == 'DELIVERED' &&
                          order.remittanceStatus != null) ...[
                        const SizedBox(height: 4),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color:
                                order.remittanceStatus == 'REMITTED'
                                    ? Colors.green.withOpacity(0.2)
                                    : (order.remittanceStatus == 'IN_BATCH'
                                        ? Colors.blue.withOpacity(0.2)
                                        : Colors.orange.withOpacity(0.2)),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color:
                                  order.remittanceStatus == 'REMITTED'
                                      ? Colors.green
                                      : (order.remittanceStatus == 'IN_BATCH'
                                          ? Colors.blue
                                          : Colors.orange),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                order.remittanceStatus == 'REMITTED'
                                    ? Icons.check_circle
                                    : (order.remittanceStatus == 'IN_BATCH'
                                        ? Icons.lock
                                        : Icons.pending),
                                color:
                                    order.remittanceStatus == 'REMITTED'
                                        ? Colors.green
                                        : (order.remittanceStatus == 'IN_BATCH'
                                            ? Colors.blue
                                            : Colors.orange),
                                size: 10,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                order.remittanceStatus == 'REMITTED'
                                    ? 'Remitted'
                                    : (order.remittanceStatus == 'IN_BATCH'
                                        ? 'In Batch'
                                        : 'Pending Remit'),
                                style: TextStyle(
                                  color:
                                      order.remittanceStatus == 'REMITTED'
                                          ? Colors.green
                                          : (order.remittanceStatus ==
                                                  'IN_BATCH'
                                              ? Colors.blue
                                              : Colors.orange),
                                  fontSize: 10,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (order.customer != null) ...[
                Row(
                  children: [
                    const Icon(Icons.person, size: 16),
                    const SizedBox(width: 8),
                    Text(
                      order.customer!.fullName,
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                if (order.customer!.phone != null &&
                    order.customer!.phone!.isNotEmpty) ...[
                  Row(
                    children: [
                      const Icon(Icons.phone, size: 16),
                      const SizedBox(width: 8),
                      Text(order.customer!.phone!),
                    ],
                  ),
                  const SizedBox(height: 4),
                ],
                if (order.customer!.whatsapp != null &&
                    order.customer!.whatsapp!.isNotEmpty) ...[
                  Row(
                    children: [
                      const FaIcon(
                        FontAwesomeIcons.whatsapp,
                        color: Color(0xFF25D366),
                        size: 16,
                      ), // Using authentic WhatsApp icon and green color
                      const SizedBox(width: 8),
                      Text(order.customer!.whatsapp!),
                    ],
                  ),
                  const SizedBox(height: 4),
                ],
              ],
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.location_on, size: 16),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(order.shippingAddress ?? 'No address provided'),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (order.riderName != null) ...[
                Row(
                  children: [
                    const Icon(
                      Icons.motorcycle,
                      color: Colors.purpleAccent,
                      size: 16,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Rider: ${order.riderName}',
                      style: const TextStyle(
                        color: Colors.purpleAccent,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
              ],

              if (order.orderItems.isNotEmpty) ...[
                const Text(
                  'Products',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.black26,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Column(
                    children:
                        order.orderItems
                            .map(
                              (item) => Padding(
                                padding: const EdgeInsets.only(bottom: 4),
                                child: Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Expanded(
                                      child: Text(
                                        '${item.quantity}x ${item.productName ?? 'Unknown Product'}',
                                        style: const TextStyle(fontSize: 13),
                                      ),
                                    ),
                                    if (item.totalPrice != null)
                                      Text(
                                        '₦${item.totalPrice!.toStringAsFixed(0)}',
                                        style: const TextStyle(fontSize: 13),
                                      ),
                                  ],
                                ),
                              ),
                            )
                            .toList(),
                  ),
                ),
                const SizedBox(height: 12),
                if (order.discount != null && order.discount! > 0)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Discount',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                        Text(
                          '-₦${order.discount!.toStringAsFixed(0)}',
                          style: const TextStyle(
                            color: Colors.redAccent,
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                          ),
                        ),
                      ],
                    ),
                  ),
                if (order.totalAmount != null)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Total Amount',
                        style: TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '₦${order.totalAmount!.toStringAsFixed(0)}',
                        style: const TextStyle(
                          color: Colors.greenAccent,
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                    ],
                  ),
                if (order.deliveryFee != null && order.deliveryFee! > 0) ...[
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Delivery Fee',
                        style: TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '₦${order.deliveryFee!.toStringAsFixed(0)}',
                        style: const TextStyle(
                          color: Colors.orangeAccent,
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ],
              ],
              FutureBuilder<String?>(
                future: _getLastActionAuthor(),
                builder: (context, snapshot) {
                  if (snapshot.hasData && snapshot.data != null) {
                    return Row(
                      children: [
                        const Icon(
                          Icons.security,
                          color: Colors.orangeAccent,
                          size: 16,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Authorized by: ${snapshot.data}',
                          style: const TextStyle(
                            color: Colors.orangeAccent,
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    );
                  }
                  return const SizedBox();
                },
              ),
              const SizedBox(height: 16),

              if (isWorking)
                const Center(child: LinearProgressIndicator())
              else if (order.status == 'CONFIRMED' ||
                  order.status == 'ASSIGNED_TO_PARTNER' ||
                  order.status == 'ASSIGNED') ...[
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.red.withOpacity(0.8),
                        ),
                        onPressed:
                            () => _updateStatus(
                              context,
                              ref,
                              'REJECTED_BY_PARTNER',
                            ),
                        child: const Text('Reject'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green,
                        ),
                        onPressed: () => _showAcceptWithFeeDialog(context, ref),
                        child: const Text('Accept'),
                      ),
                    ),
                  ],
                ),
              ] else if (order.status == 'ACCEPTED_BY_PARTNER' ||
                  order.status == 'OUT_FOR_DELIVERY') ...[
                if (order.riderName == null) ...[
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        side: const BorderSide(color: Colors.purpleAccent),
                      ),
                      onPressed: () => _showAssignRiderDialog(context, ref),
                      icon: const Icon(
                        Icons.motorcycle,
                        color: Colors.purpleAccent,
                      ),
                      label: const Text(
                        'Assign Rider',
                        style: TextStyle(color: Colors.purpleAccent),
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                ],
                if (order.status == 'ACCEPTED_BY_PARTNER')
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.blue,
                      ),
                      onPressed:
                          () => _updateStatus(context, ref, 'OUT_FOR_DELIVERY'),
                      child: const Text('Start Delivery (Out for Delivery)'),
                    ),
                  ),
              ],
              if (order.status == 'OUT_FOR_DELIVERY') ...[
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.red,
                        ),
                        onPressed: () => _showFailureDialog(context, ref),
                        child: const Text('Failed'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green,
                        ),
                        onPressed:
                            () => _updateStatus(context, ref, 'DELIVERED'),
                        child: const Text('Delivered'),
                      ),
                    ),
                  ],
                ),
              ],

              if (isOpsManager &&
                  order.status != 'DELIVERED' &&
                  order.status != 'CANCELLED' &&
                  order.status != 'RETURNED') ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: Colors.orangeAccent),
                    ),
                    onPressed: () => _showReassignDialog(context, ref),
                    icon: const Icon(
                      Icons.swap_horiz,
                      color: Colors.orangeAccent,
                    ),
                    label: const Text(
                      'Reassign Partner (Ops)',
                      style: TextStyle(color: Colors.orangeAccent),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
