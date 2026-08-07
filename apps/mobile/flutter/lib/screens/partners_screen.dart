import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/inventory_provider.dart';
import '../providers/auth_provider.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';
import '../widgets/glass_container.dart';
import '../models/logistics_partner.dart';
import '../widgets/add_edit_partner_modal.dart';

class PartnersScreen extends ConsumerWidget {
  const PartnersScreen({Key? key}) : super(key: key);

  void _showAddEditModal(BuildContext context, [LogisticsPartner? partner]) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => AddEditPartnerModal(partner: partner),
    );
  }

  void _deletePartner(
    BuildContext context,
    WidgetRef ref,
    LogisticsPartner partner,
  ) {
    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            title: const Text('Delete Partner'),
            content: Text(
              'Are you sure you want to delete ${partner.companyName}?',
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('Cancel'),
              ),
              TextButton(
                onPressed: () {
                  ref
                      .read(logisticsPartnersProvider.notifier)
                      .deletePartner(partner.id);
                  Navigator.of(ctx).pop();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Partner deleted'),
                      backgroundColor: Colors.red,
                    ),
                  );
                },
                child: const Text(
                  'Delete',
                  style: TextStyle(color: Colors.red),
                ),
              ),
            ],
          ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final partnersAsync = ref.watch(logisticsPartnersProvider);
    final authProfileAsync = ref.watch(authProfileProvider);

    return Scaffold(
      appBar: const DashboardAppBar(title: 'Partners & Hubs'),
      drawer: const DashboardDrawer(currentRoute: 'partners'),
      extendBodyBehindAppBar: true,
      body: AppBackground(
        child: authProfileAsync.when(
          data: (profile) {
            final isAuthorized =
                profile.role == 'SUPER_ADMIN' ||
                profile.role == 'OPERATIONS_MANAGER';

            if (!isAuthorized) {
              return const Center(
                child: Text(
                  'Access Denied. Contact your administrator.',
                  style: TextStyle(color: Colors.red, fontSize: 18),
                ),
              );
            }

            return SafeArea(
              child: partnersAsync.when(
                data: (partners) {
                  if (partners.isEmpty) {
                    return const Center(child: Text('No partners found.'));
                  }

                  return RefreshIndicator(
                    onRefresh: () async {
                      ref.invalidate(logisticsPartnersProvider);
                    },
                    child: ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: partners.length,
                      itemBuilder: (context, index) {
                        final partner = partners[index];
                        final isActive = partner.status == 'ACTIVE';

                        return Padding(
                          padding: const EdgeInsets.only(bottom: 16),
                          child: GlassContainer(
                            padding: const EdgeInsets.all(16),
                            borderRadius: BorderRadius.circular(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Expanded(
                                      child: Text(
                                        partner.companyName,
                                        style: const TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color:
                                            isActive
                                                ? Colors.green.withOpacity(0.2)
                                                : Colors.grey.withOpacity(0.2),
                                        borderRadius: BorderRadius.circular(12),
                                        border: Border.all(
                                          color:
                                              isActive
                                                  ? Colors.green
                                                  : Colors.grey,
                                        ),
                                      ),
                                      child: Text(
                                        partner.status ?? 'UNKNOWN',
                                        style: TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.bold,
                                          color:
                                              isActive
                                                  ? Colors.green
                                                  : Colors.grey,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.map,
                                      size: 16,
                                      color: Colors.blueAccent,
                                    ),
                                    const SizedBox(width: 8),
                                    Text(partner.region ?? 'No Region'),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.person,
                                      size: 16,
                                      color: Colors.grey,
                                    ),
                                    const SizedBox(width: 8),
                                    Text(
                                      partner.contactName ?? 'No Contact Name',
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.phone,
                                      size: 16,
                                      color: Colors.grey,
                                    ),
                                    const SizedBox(width: 8),
                                    Text(partner.contactPhone ?? 'No Phone'),
                                  ],
                                ),
                                if (partner.coveredLocations != null &&
                                    partner.coveredLocations!.isNotEmpty) ...[
                                  const SizedBox(height: 8),
                                  const Text(
                                    'Coverage Areas:',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.grey,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Wrap(
                                    spacing: 4,
                                    runSpacing: 4,
                                    children:
                                        partner.coveredLocations!.map((loc) {
                                          return Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 6,
                                              vertical: 2,
                                            ),
                                            decoration: BoxDecoration(
                                              color: Colors.blue.withOpacity(
                                                0.1,
                                              ),
                                              borderRadius:
                                                  BorderRadius.circular(4),
                                              border: Border.all(
                                                color: Colors.blue.withOpacity(
                                                  0.3,
                                                ),
                                              ),
                                            ),
                                            child: Text(
                                              loc,
                                              style: const TextStyle(
                                                fontSize: 10,
                                                color: Colors.blue,
                                              ),
                                            ),
                                          );
                                        }).toList(),
                                  ),
                                ],
                                const SizedBox(height: 16),
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  alignment: WrapAlignment.end,
                                  children: [
                                    TextButton.icon(
                                      onPressed:
                                          () => _showAddEditModal(
                                            context,
                                            partner,
                                          ),
                                      icon: const Icon(Icons.edit, size: 16),
                                      label: const Text('Edit'),
                                    ),
                                    TextButton.icon(
                                      onPressed:
                                          () => _deletePartner(
                                            context,
                                            ref,
                                            partner,
                                          ),
                                      icon: const Icon(
                                        Icons.delete,
                                        size: 16,
                                        color: Colors.red,
                                      ),
                                      label: const Text(
                                        'Delete',
                                        style: TextStyle(color: Colors.red),
                                      ),
                                    ),
                                    ElevatedButton.icon(
                                      onPressed: () {
                                        Navigator.pushNamed(
                                          context,
                                          '/my_deliveries',
                                          arguments: partner.id,
                                        );
                                      },
                                      icon: const Icon(
                                        Icons.local_shipping,
                                        size: 16,
                                      ),
                                      label: const Text('Deliveries'),
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: Colors.blueAccent,
                                        foregroundColor: Colors.white,
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 12,
                                          vertical: 8,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  );
                },
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (err, _) => Center(child: Text('Error: $err')),
              ),
            );
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, _) => Center(child: Text('Auth Error: $err')),
        ),
      ),
      floatingActionButton: authProfileAsync.whenOrNull(
        data: (profile) {
          if (profile.role == 'SUPER_ADMIN' ||
              profile.role == 'OPERATIONS_MANAGER') {
            return FloatingActionButton(
              onPressed: () => _showAddEditModal(context),
              backgroundColor: const Color(0xFF3B82F6),
              child: const Icon(Icons.add),
            );
          }
          return null;
        },
      ),
    );
  }
}
