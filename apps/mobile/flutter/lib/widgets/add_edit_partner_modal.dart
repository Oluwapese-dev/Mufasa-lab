import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/logistics_partner.dart';
import '../providers/inventory_provider.dart';
import '../widgets/glass_container.dart';

class AddEditPartnerModal extends ConsumerStatefulWidget {
  final LogisticsPartner? partner;

  const AddEditPartnerModal({Key? key, this.partner}) : super(key: key);

  @override
  ConsumerState<AddEditPartnerModal> createState() =>
      _AddEditPartnerModalState();
}

class _AddEditPartnerModalState extends ConsumerState<AddEditPartnerModal> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _companyNameController;
  late TextEditingController _regionController;
  late TextEditingController _contactNameController;
  late TextEditingController _contactPhoneController;
  late TextEditingController _contactEmailController;
  bool _isActive = true;
  bool _isLoading = false;
  List<String> _coveredLocations = [];

  @override
  void initState() {
    super.initState();
    _companyNameController = TextEditingController(
      text: widget.partner?.companyName ?? '',
    );
    _regionController = TextEditingController(
      text: widget.partner?.region ?? '',
    );
    _contactNameController = TextEditingController(
      text: widget.partner?.contactName ?? '',
    );
    _contactPhoneController = TextEditingController(
      text: widget.partner?.contactPhone ?? '',
    );
    _contactEmailController = TextEditingController(
      text: widget.partner?.contactEmail ?? '',
    );
    _isActive = widget.partner?.status == 'ACTIVE' || widget.partner == null;
    _coveredLocations = List<String>.from(
      widget.partner?.coveredLocations ?? [],
    );
  }

  @override
  void dispose() {
    _companyNameController.dispose();
    _regionController.dispose();
    _contactNameController.dispose();
    _contactPhoneController.dispose();
    _contactEmailController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    try {
      final notifier = ref.read(logisticsPartnersProvider.notifier);

      final newPartner = LogisticsPartner(
        id:
            widget.partner?.id ??
            '', // ID is ignored on insert, handled by Supabase
        companyName: _companyNameController.text.trim(),
        region: _regionController.text.trim(),
        contactName: _contactNameController.text.trim(),
        contactPhone: _contactPhoneController.text.trim(),
        contactEmail: _contactEmailController.text.trim(),
        coveredLocations: _coveredLocations,
        status: _isActive ? 'ACTIVE' : 'INACTIVE',
      );

      if (widget.partner == null) {
        await notifier.addPartner(newPartner);
      } else {
        await notifier.updatePartner(newPartner);
      }

      if (mounted) {
        Navigator.of(context).pop();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              widget.partner == null ? 'Partner added' : 'Partner updated',
            ),
            backgroundColor: Colors.green,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final locationsState = ref.watch(locationsProvider);

    return Padding(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
      ),
      child: GlassContainer(
        padding: const EdgeInsets.all(24.0),
        borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
        child: SingleChildScrollView(
          child: Form(
            key: _formKey,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      widget.partner == null ? 'Add Partner' : 'Edit Partner',
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.of(context).pop(),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                _buildTextField(
                  controller: _companyNameController,
                  label: 'Company Name',
                  icon: Icons.business,
                  isDark: isDark,
                  validator:
                      (value) =>
                          value == null || value.isEmpty ? 'Required' : null,
                ),
                const SizedBox(height: 16),
                _buildTextField(
                  controller: _regionController,
                  label: 'Region',
                  icon: Icons.map,
                  isDark: isDark,
                  validator:
                      (value) =>
                          value == null || value.isEmpty ? 'Required' : null,
                ),
                const SizedBox(height: 16),
                _buildTextField(
                  controller: _contactNameController,
                  label: 'Contact Name',
                  icon: Icons.person,
                  isDark: isDark,
                ),
                const SizedBox(height: 16),
                _buildTextField(
                  controller: _contactPhoneController,
                  label: 'Contact Phone',
                  icon: Icons.phone,
                  isDark: isDark,
                ),
                const SizedBox(height: 16),
                _buildTextField(
                  controller: _contactEmailController,
                  label: 'Contact Email',
                  icon: Icons.email,
                  isDark: isDark,
                ),
                const SizedBox(height: 16),
                SwitchListTile(
                  title: const Text('Active Status'),
                  value: _isActive,
                  onChanged: (val) => setState(() => _isActive = val),
                  activeColor: const Color(0xFF10B981),
                  contentPadding: EdgeInsets.zero,
                ),
                const SizedBox(height: 16),
                const Text(
                  'Coverage Areas',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                locationsState.when(
                  data: (locations) {
                    if (locations.isEmpty) {
                      return const Text(
                        'No locations found.',
                        style: TextStyle(color: Colors.grey),
                      );
                    }
                    return Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children:
                          locations.map((loc) {
                            final isSelected = _coveredLocations.contains(
                              loc.name,
                            );
                            return ChoiceChip(
                              label: Text(loc.name),
                              selected: isSelected,
                              onSelected: (selected) {
                                setState(() {
                                  if (selected) {
                                    _coveredLocations.add(loc.name);
                                  } else {
                                    _coveredLocations.remove(loc.name);
                                  }
                                });
                              },
                              selectedColor: const Color(0xFF3B82F6),
                              labelStyle: TextStyle(
                                color:
                                    isSelected
                                        ? Colors.white
                                        : (isDark
                                            ? Colors.white
                                            : Colors.black),
                                fontWeight:
                                    isSelected
                                        ? FontWeight.bold
                                        : FontWeight.normal,
                              ),
                            );
                          }).toList(),
                    );
                  },
                  loading:
                      () => const Center(child: CircularProgressIndicator()),
                  error:
                      (error, _) => Text(
                        'Error loading locations: $error',
                        style: const TextStyle(color: Colors.red),
                      ),
                ),
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: _isLoading ? null : _submit,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF3B82F6),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child:
                      _isLoading
                          ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                          : Text(
                            widget.partner == null
                                ? 'Add Partner'
                                : 'Save Changes',
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                ),
                const SizedBox(height: 16),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    required bool isDark,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      validator: validator,

      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon, color: Colors.grey),
        labelStyle: const TextStyle(color: Colors.grey),
        filled: true,
        fillColor:
            isDark
                ? Colors.white.withOpacity(0.05)
                : Colors.black.withOpacity(0.05),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(
            color:
                isDark
                    ? Colors.white.withOpacity(0.1)
                    : Colors.black.withOpacity(0.1),
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Color(0xFF3B82F6)),
        ),
      ),
    );
  }
}
