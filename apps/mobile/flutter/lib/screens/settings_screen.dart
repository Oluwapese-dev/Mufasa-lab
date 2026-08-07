import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/settings_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/glass_container.dart';
import '../widgets/dashboard_app_bar.dart';
import '../widgets/dashboard_drawer.dart';
import '../widgets/app_background.dart';

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  final _formKey = GlobalKey<FormState>();

  // Controllers
  final _companyNameCtrl = TextEditingController();
  final _currencyCtrl = TextEditingController();
  final _overdueHoursCtrl = TextEditingController();
  final _abandonedHoursCtrl = TextEditingController();
  final _supabaseUrlCtrl = TextEditingController();
  final _whatsappKeyCtrl = TextEditingController();
  final _twilioKeyCtrl = TextEditingController();
  final _commissionValueCtrl = TextEditingController();

  String _commissionType = 'FLAT';
  bool _isInitialized = false;

  @override
  void dispose() {
    _companyNameCtrl.dispose();
    _currencyCtrl.dispose();
    _overdueHoursCtrl.dispose();
    _abandonedHoursCtrl.dispose();
    _supabaseUrlCtrl.dispose();
    _whatsappKeyCtrl.dispose();
    _twilioKeyCtrl.dispose();
    _commissionValueCtrl.dispose();
    super.dispose();
  }

  void _populateControllers(Map<String, String> settings) {
    if (_isInitialized) return;
    _companyNameCtrl.text =
        settings['companyName'] ?? 'Mufasa Lab International Ltd.';
    _currencyCtrl.text = settings['currency'] ?? 'USD (\$) / NGN (₦)';
    _overdueHoursCtrl.text =
        settings['overdue_delivery_threshold_hours'] ?? '24';
    _abandonedHoursCtrl.text =
        settings['abandoned_orders_threshold_hours'] ?? '24';
    _supabaseUrlCtrl.text =
        settings['supabaseUrl'] ?? 'https://your-project.supabase.co';
    _whatsappKeyCtrl.text = settings['whatsappKey'] ?? '';
    _twilioKeyCtrl.text = settings['twilioKey'] ?? '';
    _commissionType = settings['commission_type'] ?? 'FLAT';
    _commissionValueCtrl.text = settings['commission_value'] ?? '0';
    _isInitialized = true;
  }

  Future<void> _saveSettings() async {
    if (!_formKey.currentState!.validate()) return;

    final newSettings = {
      'companyName': _companyNameCtrl.text,
      'currency': _currencyCtrl.text,
      'overdue_delivery_threshold_hours': _overdueHoursCtrl.text,
      'abandoned_orders_threshold_hours': _abandonedHoursCtrl.text,
      'supabaseUrl': _supabaseUrlCtrl.text,
      'whatsappKey': _whatsappKeyCtrl.text,
      'twilioKey': _twilioKeyCtrl.text,
      'commission_type': _commissionType,
      'commission_value': _commissionValueCtrl.text,
    };

    try {
      await ref
          .read(settingsUpdateProvider.notifier)
          .updateSettings(newSettings);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Settings saved successfully'),
            backgroundColor: Colors.green,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to save settings: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Widget _buildSection(String title, IconData icon, List<Widget> children) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 24),
      child: GlassContainer(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(icon, color: Colors.blueAccent, size: 20),
                  const SizedBox(width: 8),
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              ...children,
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(
    String label,
    TextEditingController controller, {
    bool obscureText = false,
    TextInputType? keyboardType,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: controller,
        obscureText: obscureText,
        keyboardType: keyboardType,

        decoration: InputDecoration(
          labelText: label,
          labelStyle: const TextStyle(),
          filled: true,
          fillColor: Colors.white.withOpacity(0.05),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Colors.white24),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Colors.white24),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Colors.blueAccent),
          ),
        ),
        validator:
            (value) => value == null || value.isEmpty ? 'Required field' : null,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final settingsAsync = ref.watch(platformSettingsProvider);
    final isSaving = ref.watch(settingsUpdateProvider);

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const DashboardAppBar(title: 'Platform Settings'),
      drawer: const DashboardDrawer(currentRoute: 'settings'),
      body: AppBackground(
        child: SafeArea(
          child: settingsAsync.when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error:
                (err, stack) => Center(
                  child: Text(
                    'Error: $err',
                    style: const TextStyle(color: Colors.red),
                  ),
                ),
            data: (settings) {
              WidgetsBinding.instance.addPostFrameCallback((_) {
                _populateControllers(settings);
                if (mounted) setState(() {});
              });

              if (!_isInitialized)
                return const Center(child: CircularProgressIndicator());

              return Form(
                key: _formKey,
                child: ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    _buildSection('Company Profile', Icons.business, [
                      _buildTextField('Company Legal Name', _companyNameCtrl),
                      _buildTextField('Default Currency', _currencyCtrl),
                    ]),

                    _buildSection('Logistics Rules', Icons.local_shipping, [
                      _buildTextField(
                        'Overdue Delivery Threshold (Hours)',
                        _overdueHoursCtrl,
                        keyboardType: TextInputType.number,
                      ),
                      _buildTextField(
                        'Abandoned Orders Threshold (Hours)',
                        _abandonedHoursCtrl,
                        keyboardType: TextInputType.number,
                      ),
                    ]),

                    _buildSection('API Integrations', Icons.api, [
                      _buildTextField('Supabase Project URL', _supabaseUrlCtrl),
                      _buildTextField(
                        'WhatsApp Business API Key',
                        _whatsappKeyCtrl,
                        obscureText: true,
                      ),
                      _buildTextField(
                        'Twilio Soft-Phone SID',
                        _twilioKeyCtrl,
                        obscureText: true,
                      ),
                    ]),

                    _buildSection('Commissions', Icons.monetization_on, [
                      DropdownButtonFormField<String>(
                        value: _commissionType,
                        dropdownColor: const Color(0xFF1E293B),

                        decoration: InputDecoration(
                          labelText: 'Commission Type',
                          labelStyle: const TextStyle(),
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.05),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                        items: const [
                          DropdownMenuItem(
                            value: 'FLAT',
                            child: Text('Flat Fee'),
                          ),
                          DropdownMenuItem(
                            value: 'PERCENTAGE',
                            child: Text('Percentage'),
                          ),
                        ],
                        onChanged: (val) {
                          if (val != null)
                            setState(() => _commissionType = val);
                        },
                      ),
                      const SizedBox(height: 16),
                      _buildTextField(
                        'Commission Value',
                        _commissionValueCtrl,
                        keyboardType: const TextInputType.numberWithOptions(
                          decimal: true,
                        ),
                      ),
                    ]),

                    const SizedBox(height: 16),
                    ElevatedButton.icon(
                      onPressed: isSaving ? null : _saveSettings,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.blueAccent,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      icon:
                          isSaving
                              ? const SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  color: Colors.white,
                                ),
                              )
                              : const Icon(Icons.save),
                      label: Text(
                        isSaving ? 'Saving...' : 'Save Configuration',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    const SizedBox(height: 32),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}
