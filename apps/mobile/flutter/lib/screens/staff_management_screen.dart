import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../providers/staff_management_provider.dart';
import '../providers/auth_provider.dart';
import '../models/staff_profile.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class StaffManagementScreen extends ConsumerWidget {
  const StaffManagementScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final staffState = ref.watch(staffManagementProvider);
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Staff Management'),
      drawer: const DashboardDrawer(currentRoute: 'staff_management'),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showAddStaffDialog(context, ref),
        backgroundColor: const Color(0xFF10B981),
        child: const Icon(Icons.person_add),
      ),
      body: AppBackground(
        child: SafeArea(
          child: staffState.when(
            data: (staffList) {
              if (staffList.isEmpty) {
                return const Center(child: Text('No staff profiles found'));
              }

              return RefreshIndicator(
                onRefresh:
                    () =>
                        ref.read(staffManagementProvider.notifier).fetchStaff(),
                child: ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: staffList.length,
                  itemBuilder: (context, index) {
                    final staff = staffList[index];
                    return _StaffCard(staff: staff);
                  },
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

  void _showAddStaffDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder: (ctx) => _AddStaffDialog(parentContext: context, ref: ref),
    );
  }
}

class _StaffCard extends ConsumerWidget {
  final StaffProfile staff;

  const _StaffCard({required this.staff});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final hasNoAccess = staff.role == null || staff.role!.isEmpty;

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassContainer(
        child: ListTile(
          leading: CircleAvatar(
            backgroundColor:
                hasNoAccess
                    ? Colors.grey
                    : const Color(0xFF10B981).withOpacity(0.2),
            child: Icon(
              Icons.person,
              color: hasNoAccess ? Colors.white54 : const Color(0xFF10B981),
            ),
          ),
          title: Text(
            staff.fullName ?? 'Unknown User',
            style: TextStyle(fontWeight: FontWeight.bold),
          ),
          subtitle: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(staff.email ?? 'No email', style: TextStyle(fontSize: 12)),
              const SizedBox(height: 4),
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color:
                          hasNoAccess
                              ? Colors.red.withOpacity(0.2)
                              : Colors.blue.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: hasNoAccess ? Colors.red : Colors.blue,
                      ),
                    ),
                    child: Text(
                      staff.role ?? 'REVOKED',
                      style: TextStyle(
                        color: hasNoAccess ? Colors.red : Colors.blue,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  if (staff.logisticsPartnerId != null) ...[
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.orange.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: Colors.orange),
                      ),
                      child: const Text(
                        'HUB ASSIGNED',
                        style: TextStyle(
                          color: Colors.orange,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ],
          ),
          trailing: IconButton(
            icon: const Icon(Icons.edit),
            onPressed: () => _showEditDialog(context, ref),
          ),
        ),
      ),
    );
  }

  void _showEditDialog(BuildContext context, WidgetRef ref) {
    String? selectedRole = staff.role;
    String? selectedPartner = staff.logisticsPartnerId;

    showDialog(
      context: context,
      builder:
          (ctx) => StatefulBuilder(
            builder:
                (context, setState) => AlertDialog(
                  backgroundColor: Theme.of(context).cardColor,
                  title: Text('Edit ${staff.fullName}'),
                  content: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      DropdownButtonFormField<String>(
                        value: selectedRole,
                        decoration: const InputDecoration(labelText: 'Role'),
                        items:
                            [
                                  'SUPER_ADMIN',
                                  'OPERATIONS_MANAGER',
                                  'CALL_CENTER_AGENT',
                                  'HUB_MANAGER',
                                  'PARTNER_USER',
                                  'DELIVERY_DRIVER',
                                ]
                                .map(
                                  (r) => DropdownMenuItem(
                                    value: r,
                                    child: Text(r),
                                  ),
                                )
                                .toList(),
                        onChanged: (val) => setState(() => selectedRole = val),
                      ),
                      const SizedBox(height: 16),
                      if (selectedRole == 'HUB_MANAGER' ||
                          selectedRole == 'PARTNER_USER')
                        FutureBuilder(
                          future: Supabase.instance.client
                              .from('logistics_partners')
                              .select('id, company_name')
                              .eq('status', 'ACTIVE'),
                          builder: (context, snapshot) {
                            if (!snapshot.hasData)
                              return const LinearProgressIndicator();
                            final partners = snapshot.data as List;
                            return DropdownButtonFormField<String>(
                              value: selectedPartner,
                              decoration: const InputDecoration(
                                labelText: 'Assign Hub/Partner',
                              ),
                              items:
                                  partners
                                      .map(
                                        (p) => DropdownMenuItem<String>(
                                          value: p['id'].toString(),
                                          child: Text(
                                            p['company_name'].toString(),
                                          ),
                                        ),
                                      )
                                      .toList(),
                              onChanged:
                                  (val) =>
                                      setState(() => selectedPartner = val),
                            );
                          },
                        ),
                    ],
                  ),
                  actions: [
                    TextButton(
                      onPressed: () {
                        Navigator.pop(ctx);
                        ref
                            .read(staffManagementProvider.notifier)
                            .deleteStaff(staff.id);
                      },
                      child: const Text(
                        'Revoke Access',
                        style: TextStyle(color: Colors.red),
                      ),
                    ),
                    TextButton(
                      onPressed: () => Navigator.pop(ctx),
                      child: const Text('Cancel'),
                    ),
                    ElevatedButton(
                      onPressed: () async {
                        Navigator.pop(ctx);
                        try {
                          await ref
                              .read(staffManagementProvider.notifier)
                              .updateRoleAndHub(
                                staff.id,
                                selectedRole ?? '',
                                selectedPartner,
                              );
                          if (context.mounted)
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Updated successfully'),
                                backgroundColor: Colors.green,
                              ),
                            );
                        } catch (e) {
                          if (context.mounted)
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Error: $e'),
                                backgroundColor: Colors.red,
                              ),
                            );
                        }
                      },
                      child: const Text('Save'),
                    ),
                  ],
                ),
          ),
    );
  }
}

class _AddStaffDialog extends StatefulWidget {
  final BuildContext parentContext;
  final WidgetRef ref;
  const _AddStaffDialog({required this.parentContext, required this.ref});

  @override
  State<_AddStaffDialog> createState() => _AddStaffDialogState();
}

class _AddStaffDialogState extends State<_AddStaffDialog> {
  final _formKey = GlobalKey<FormState>();
  String _fullName = '';
  String _email = '';
  String _password = '';
  String _role = 'CALL_CENTER_AGENT';
  String? _partnerId;
  bool _isLoading = false;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      backgroundColor: Theme.of(context).cardColor,
      title: const Text('Add New Staff'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextFormField(
                decoration: const InputDecoration(labelText: 'Full Name'),
                onSaved: (v) => _fullName = v!,
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                decoration: const InputDecoration(labelText: 'Email Address'),
                keyboardType: TextInputType.emailAddress,
                onSaved: (v) => _email = v!,
                validator:
                    (v) =>
                        v!.isEmpty || !v.contains('@') ? 'Invalid email' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Password (min 6 chars)',
                ),
                obscureText: true,
                onSaved: (v) => _password = v!,
                validator: (v) => v!.length < 6 ? 'Too short' : null,
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                value: _role,
                decoration: const InputDecoration(labelText: 'Role'),
                items:
                    [
                          'SUPER_ADMIN',
                          'OPERATIONS_MANAGER',
                          'CALL_CENTER_AGENT',
                          'HUB_MANAGER',
                          'PARTNER_USER',
                          'DELIVERY_DRIVER',
                        ]
                        .map((r) => DropdownMenuItem(value: r, child: Text(r)))
                        .toList(),
                onChanged: (val) => setState(() => _role = val!),
              ),
              const SizedBox(height: 12),
              if (_role == 'HUB_MANAGER' || _role == 'PARTNER_USER')
                FutureBuilder(
                  future: Supabase.instance.client
                      .from('logistics_partners')
                      .select('id, company_name')
                      .eq('status', 'ACTIVE'),
                  builder: (context, snapshot) {
                    if (!snapshot.hasData)
                      return const LinearProgressIndicator();
                    final partners = snapshot.data as List;
                    return DropdownButtonFormField<String>(
                      value: _partnerId,
                      decoration: const InputDecoration(
                        labelText: 'Assign Hub/Partner (Required)',
                      ),
                      items:
                          partners
                              .map(
                                (p) => DropdownMenuItem<String>(
                                  value: p['id'].toString(),
                                  child: Text(p['company_name'].toString()),
                                ),
                              )
                              .toList(),
                      onChanged: (val) => setState(() => _partnerId = val),
                      validator:
                          (v) => v == null ? 'Required for this role' : null,
                    );
                  },
                ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed:
              _isLoading
                  ? null
                  : () async {
                    if (_formKey.currentState!.validate()) {
                      _formKey.currentState!.save();
                      setState(() => _isLoading = true);
                      try {
                        await widget.ref
                            .read(staffManagementProvider.notifier)
                            .createStaff(
                              fullName: _fullName,
                              email: _email,
                              password: _password,
                              role: _role,
                              logisticsPartnerId: _partnerId,
                            );
                        if (mounted) {
                          Navigator.pop(context);
                          ScaffoldMessenger.of(
                            widget.parentContext,
                          ).showSnackBar(
                            const SnackBar(
                              content: Text(
                                'Staff account created successfully!',
                              ),
                              backgroundColor: Colors.green,
                            ),
                          );
                        }
                      } catch (e) {
                        if (mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Error: $e'),
                              backgroundColor: Colors.red,
                            ),
                          );
                        }
                      } finally {
                        if (mounted) setState(() => _isLoading = false);
                      }
                    }
                  },
          child:
              _isLoading
                  ? const SizedBox(
                    height: 16,
                    width: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                  : const Text('Create Account'),
        ),
      ],
    );
  }
}
