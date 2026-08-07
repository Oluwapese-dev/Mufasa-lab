import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/partner_riders_provider.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class PartnerRidersScreen extends ConsumerWidget {
  const PartnerRidersScreen({super.key});

  void _showAddRiderDialog(BuildContext context, WidgetRef ref) {
    final nameController = TextEditingController();
    final phoneController = TextEditingController();

    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Add New Rider'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TextField(
                  controller: nameController,

                  decoration: const InputDecoration(
                    labelText: 'Full Name',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: phoneController,
                  keyboardType: TextInputType.phone,

                  decoration: const InputDecoration(
                    labelText: 'Phone Number',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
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
                  final name = nameController.text.trim();
                  final phone = phoneController.text.trim();
                  if (name.isNotEmpty && phone.isNotEmpty) {
                    Navigator.pop(ctx);
                    try {
                      await ref
                          .read(riderActionProvider.notifier)
                          .addRider(name, phone);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Rider added successfully!'),
                          ),
                        );
                      }
                    } catch (e) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(
                          context,
                        ).showSnackBar(SnackBar(content: Text('Error: $e')));
                      }
                    }
                  }
                },
                style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                child: const Text('Add Rider'),
              ),
            ],
          ),
    );
  }

  void _showEditRiderDialog(BuildContext context, WidgetRef ref, Rider rider) {
    final nameController = TextEditingController(text: rider.name);
    final phoneController = TextEditingController(text: rider.phone);

    showDialog(
      context: context,
      builder:
          (ctx) => AlertDialog(
            backgroundColor: Theme.of(context).cardColor,
            title: const Text('Edit Rider'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TextField(
                  controller: nameController,

                  decoration: const InputDecoration(
                    labelText: 'Full Name',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: phoneController,
                  keyboardType: TextInputType.phone,

                  decoration: const InputDecoration(
                    labelText: 'Phone Number',
                    labelStyle: TextStyle(),
                    enabledBorder: UnderlineInputBorder(
                      borderSide: BorderSide(color: Colors.white24),
                    ),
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
                  final name = nameController.text.trim();
                  final phone = phoneController.text.trim();
                  if (name.isNotEmpty && phone.isNotEmpty) {
                    Navigator.pop(ctx);
                    try {
                      await ref
                          .read(riderActionProvider.notifier)
                          .updateRider(rider.id, name, phone);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Rider updated successfully!'),
                          ),
                        );
                      }
                    } catch (e) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(
                          context,
                        ).showSnackBar(SnackBar(content: Text('Error: $e')));
                      }
                    }
                  }
                },
                style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                child: const Text('Update Rider'),
              ),
            ],
          ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ridersState = ref.watch(partnerRidersProvider);
    final isWorking = ref.watch(riderActionProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'My Riders'),
      drawer: const DashboardDrawer(currentRoute: 'partner_riders'),
      body: AppBackground(
        child: SafeArea(
          child: Column(
            children: [
              if (isWorking) const LinearProgressIndicator(),
              Expanded(
                child: ridersState.when(
                  data: (riders) {
                    if (riders.isEmpty) {
                      return const Center(
                        child: Text('No riders found. Add one below.'),
                      );
                    }
                    return RefreshIndicator(
                      onRefresh: () async => ref.refresh(partnerRidersProvider),
                      child: ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: riders.length,
                        itemBuilder: (context, index) {
                          final rider = riders[index];
                          final isActive = rider.status == 'ACTIVE';

                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: Opacity(
                              opacity: isActive ? 1.0 : 0.5,
                              child: GlassContainer(
                                child: ListTile(
                                  leading: CircleAvatar(
                                    backgroundColor:
                                        isActive
                                            ? Colors.blueAccent
                                            : Colors.grey,
                                    child: const Icon(Icons.motorcycle),
                                  ),
                                  title: Text(
                                    rider.name,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  subtitle: Text(rider.phone ?? 'No phone'),
                                  trailing: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 8,
                                          vertical: 4,
                                        ),
                                        decoration: BoxDecoration(
                                          color:
                                              isActive
                                                  ? Colors.green.withOpacity(
                                                    0.2,
                                                  )
                                                  : Colors.red.withOpacity(0.2),
                                          borderRadius: BorderRadius.circular(
                                            8,
                                          ),
                                          border: Border.all(
                                            color:
                                                isActive
                                                    ? Colors.green
                                                    : Colors.red,
                                          ),
                                        ),
                                        child: Text(
                                          rider.status,
                                          style: TextStyle(
                                            color:
                                                isActive
                                                    ? Colors.green
                                                    : Colors.red,
                                            fontSize: 10,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                      PopupMenuButton<String>(
                                        icon: const Icon(Icons.more_vert),
                                        color: Theme.of(context).cardColor,
                                        onSelected: (value) async {
                                          if (value == 'edit') {
                                            _showEditRiderDialog(
                                              context,
                                              ref,
                                              rider,
                                            );
                                          } else if (value == 'toggle') {
                                            final newStatus =
                                                isActive
                                                    ? 'INACTIVE'
                                                    : 'ACTIVE';
                                            try {
                                              await ref
                                                  .read(
                                                    riderActionProvider
                                                        .notifier,
                                                  )
                                                  .toggleRiderStatus(
                                                    rider.id,
                                                    newStatus,
                                                  );
                                              if (context.mounted) {
                                                ScaffoldMessenger.of(
                                                  context,
                                                ).showSnackBar(
                                                  SnackBar(
                                                    content: Text(
                                                      'Rider marked as $newStatus',
                                                    ),
                                                  ),
                                                );
                                              }
                                            } catch (e) {
                                              if (context.mounted) {
                                                ScaffoldMessenger.of(
                                                  context,
                                                ).showSnackBar(
                                                  SnackBar(
                                                    content: Text('Error: $e'),
                                                  ),
                                                );
                                              }
                                            }
                                          }
                                        },
                                        itemBuilder:
                                            (context) => [
                                              const PopupMenuItem(
                                                value: 'edit',
                                                child: Text('Edit Details'),
                                              ),
                                              PopupMenuItem(
                                                value: 'toggle',
                                                child: Text(
                                                  isActive
                                                      ? 'Deactivate Rider'
                                                      : 'Reactivate Rider',
                                                  style: TextStyle(
                                                    color:
                                                        isActive
                                                            ? Colors.redAccent
                                                            : Colors
                                                                .greenAccent,
                                                  ),
                                                ),
                                              ),
                                            ],
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    );
                  },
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
              ),
            ],
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showAddRiderDialog(context, ref),
        backgroundColor: Colors.blueAccent,
        child: const Icon(Icons.add),
      ),
    );
  }
}
