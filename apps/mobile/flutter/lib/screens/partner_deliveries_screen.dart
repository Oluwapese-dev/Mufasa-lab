import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_deliveries_provider.dart';
import '../models/order.dart';
import '../theme/app_theme.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/auth_provider.dart';

class PartnerDeliveriesScreen extends ConsumerWidget {
  const PartnerDeliveriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final partnerId = ModalRoute.of(context)?.settings.arguments as String?;
    final deliveriesState = ref.watch(partnerDeliveriesProvider(partnerId));
    final theme = Theme.of(context);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'My Deliveries'),
      drawer: const DashboardDrawer(currentRoute: 'my_deliveries'),
      body: AppBackground(
        child: SafeArea(
          child: deliveriesState.when(
            data: (orders) {
              if (orders.isEmpty) {
                return const Center(child: Text('No assigned deliveries found', style: TextStyle(color: Colors.white)));
              }

              return RefreshIndicator(
                onRefresh: () async => ref.refresh(partnerDeliveriesProvider(partnerId)),
                child: ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: orders.length,
                  itemBuilder: (context, index) {
                    final order = orders[index];
                    return _DeliveryCard(order: order, selectedPartnerId: partnerId);
                  },
                ),
              );
            },
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (err, stack) => Center(child: Text('Error: $err', style: const TextStyle(color: Colors.red))),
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

  void _updateStatus(BuildContext context, WidgetRef ref, String newStatus, {String? reason}) async {
    try {
      await ref.read(deliveryActionsProvider.notifier).updateDeliveryStatus(order.id, newStatus, reason);
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Order marked as $newStatus')));
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  void _showFailureDialog(BuildContext context, WidgetRef ref) {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Theme.of(context).cardColor,
        title: const Text('Report Failure'),
        content: TextField(
          controller: controller,
          decoration: const InputDecoration(labelText: 'Reason for failure'),
          maxLines: 3,
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(ctx);
              _updateStatus(context, ref, 'FAILED_DELIVERY', reason: controller.text);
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
      builder: (ctx) => AlertDialog(
        backgroundColor: Theme.of(context).cardColor,
        title: const Text('Reassign Order'),
        content: FutureBuilder(
          future: Supabase.instance.client.from('logistics_partners').select('id, company_name').eq('status', 'ACTIVE'),
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const SizedBox(height: 50, child: Center(child: CircularProgressIndicator()));
            }
            if (!snapshot.hasData || (snapshot.data as List).isEmpty) {
              return const Text('No active partners found.');
            }
            final partners = snapshot.data as List;
            return DropdownButtonFormField<String>(
              decoration: const InputDecoration(labelText: 'Select Partner'),
              dropdownColor: Theme.of(context).cardColor,
              items: partners.map((p) => DropdownMenuItem<String>(
                value: p['id'].toString(),
                child: Text(p['company_name'].toString(), style: const TextStyle(color: Colors.white)),
              )).toList(),
              onChanged: (val) async {
                if (val != null) {
                  Navigator.pop(ctx);
                  try {
                    await ref.read(deliveryActionsProvider.notifier).reassignOrder(order.id, val);
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Order reassigned.', style: TextStyle(color: Colors.white)), backgroundColor: Colors.green));
                    }
                  } catch(e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e', style: const TextStyle(color: Colors.white)), backgroundColor: Colors.red));
                    }
                  }
                }
              },
            );
          },
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
        ],
      ),
    );
  }

  Future<String?> _getLastActionAuthor() async {
    try {
      final res = await Supabase.instance.client
          .from('audit_logs')
          .select('user_id')
          .eq('entity_id', order.id)
          .order('created_at', ascending: false)
          .limit(1)
          .maybeSingle();
      
      if (res != null && res['user_id'] != null) {
        final staffRes = await Supabase.instance.client
            .from('staff_profiles')
            .select('first_name, last_name')
            .eq('id', res['user_id'])
            .maybeSingle();
        if (staffRes != null) {
          return '${staffRes['first_name']} ${staffRes['last_name']}';
        }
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
    final isOpsManager = authProfile?.role == 'SUPER_ADMIN' || authProfile?.role == 'OPERATIONS_MANAGER';

    Color statusColor;
    switch (order.status) {
      case 'DELIVERED': statusColor = Colors.green; break;
      case 'FAILED_DELIVERY': statusColor = Colors.red; break;
      case 'ASSIGNED_TO_PARTNER':
      case 'ASSIGNED': statusColor = Colors.orange; break;
      case 'OUT_FOR_DELIVERY': statusColor = Colors.blue; break;
      default: statusColor = Colors.grey;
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
                  Text('Order #${order.id.substring(0, 8).toUpperCase()}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16)),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: statusColor.withOpacity(0.2), borderRadius: BorderRadius.circular(12), border: Border.all(color: statusColor)),
                    child: Text(order.status ?? 'UNKNOWN', style: TextStyle(color: statusColor, fontSize: 10, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (order.customer != null) ...[
                Row(children: [
                  const Icon(Icons.person, color: Colors.white54, size: 16),
                  const SizedBox(width: 8),
                  Text('${order.customer!.firstName} ${order.customer!.lastName}', style: const TextStyle(color: Colors.white70)),
                ]),
                const SizedBox(height: 4),
              ],
              Row(children: [
                const Icon(Icons.location_on, color: Colors.white54, size: 16),
                const SizedBox(width: 8),
                Expanded(child: Text(order.shippingAddress ?? 'No address provided', style: const TextStyle(color: Colors.white70))),
              ]),
              const SizedBox(height: 8),
              FutureBuilder<String?>(
                future: _getLastActionAuthor(),
                builder: (context, snapshot) {
                  if (snapshot.hasData && snapshot.data != null) {
                    return Row(
                      children: [
                        const Icon(Icons.security, color: Colors.orangeAccent, size: 16),
                        const SizedBox(width: 8),
                        Text('Authorized by: ${snapshot.data}', style: const TextStyle(color: Colors.orangeAccent, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    );
                  }
                  return const SizedBox();
                }
              ),
              const SizedBox(height: 16),
              
              if (isWorking)
                const Center(child: LinearProgressIndicator())
              else if (order.status == 'ASSIGNED_TO_PARTNER' || order.status == 'ASSIGNED') ...[
                Row(
                  children: [
                    Expanded(child: ElevatedButton(
                      style: ElevatedButton.styleFrom(backgroundColor: Colors.red.withOpacity(0.8)),
                      onPressed: () => _updateStatus(context, ref, 'REJECTED_BY_PARTNER'),
                      child: const Text('Reject', style: TextStyle(color: Colors.white)),
                    )),
                    const SizedBox(width: 12),
                    Expanded(child: ElevatedButton(
                      style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
                      onPressed: () => _updateStatus(context, ref, 'ACCEPTED_BY_PARTNER'),
                      child: const Text('Accept', style: TextStyle(color: Colors.white)),
                    )),
                  ],
                ),
              ] else if (order.status == 'ACCEPTED_BY_PARTNER') ...[
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                    onPressed: () => _updateStatus(context, ref, 'OUT_FOR_DELIVERY'),
                    child: const Text('Start Delivery (Out for Delivery)', style: TextStyle(color: Colors.white)),
                  ),
                ),
              ] else if (order.status == 'OUT_FOR_DELIVERY') ...[
                Row(
                  children: [
                    Expanded(child: ElevatedButton(
                      style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
                      onPressed: () => _showFailureDialog(context, ref),
                      child: const Text('Failed', style: TextStyle(color: Colors.white)),
                    )),
                    const SizedBox(width: 12),
                    Expanded(child: ElevatedButton(
                      style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
                      onPressed: () => _updateStatus(context, ref, 'DELIVERED'),
                      child: const Text('Delivered', style: TextStyle(color: Colors.white)),
                    )),
                  ],
                ),
              ],
              
              if (isOpsManager && order.status != 'DELIVERED' && order.status != 'CANCELLED' && order.status != 'RETURNED') ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(side: const BorderSide(color: Colors.orangeAccent)),
                    onPressed: () => _showReassignDialog(context, ref),
                    icon: const Icon(Icons.swap_horiz, color: Colors.orangeAccent),
                    label: const Text('Reassign Partner (Ops)', style: TextStyle(color: Colors.orangeAccent)),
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
