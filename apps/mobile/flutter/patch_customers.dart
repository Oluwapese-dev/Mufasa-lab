import 'dart:io';

void main() {
  final file = 'lib/screens/customers_screen.dart';
  var f = File(file);
  var content = f.readAsStringSync();
  
  if (!content.contains('import ''../providers/auth_provider.dart'';')) {
    content = content.replaceFirst('import ''../providers/theme_provider.dart'';', 'import ''../providers/theme_provider.dart'';\nimport ''../providers/auth_provider.dart'';');
  }

  // Inside build: final customersAsync = ref.watch(customersProvider);
  if (!content.contains('final canEdit =')) {
    content = content.replaceFirst(
      'final customersAsync = ref.watch(customersProvider);',
      'final customersAsync = ref.watch(customersProvider);\n    final authState = ref.watch(authProfileProvider);\n    final role = authState.value?.role;\n    final canEdit = role == \'SUPER_ADMIN\' || role == \'OPERATIONAL_MANAGER\' || role == \'OPERATIONS_MANAGER\';'
    );
  }

  // Pass canEdit to _buildCustomerCard
  content = content.replaceAll(
    'Widget _buildCustomerCard(BuildContext context, Customer customer, bool isDark) {',
    'Widget _buildCustomerCard(BuildContext context, Customer customer, bool isDark, bool canEdit) {'
  );
  content = content.replaceAll(
    '_buildCustomerCard(context, filtered[index], isDark)',
    '_buildCustomerCard(context, filtered[index], isDark, canEdit)'
  );

  // Wrap the action buttons container with if (canEdit)
  content = content.replaceAll(
    '// Actions: Edit & Delete\n            Container(',
    '// Actions: Edit & Delete\n            if (canEdit) Container('
  );
  
  // Also hide the top right add icon
  content = content.replaceAll(
    '          IconButton(\n            icon: const Icon(Icons.person_add_rounded),\n            color: isDark ? Colors.white : Colors.black,\n            onPressed: () => _showAddEditSheet(context, null),\n          ),',
    '          if (canEdit) IconButton(\n            icon: const Icon(Icons.person_add_rounded),\n            color: isDark ? Colors.white : Colors.black,\n            onPressed: () => _showAddEditSheet(context, null),\n          ),'
  );

  f.writeAsStringSync(content);
  print('Patched customers_screen.dart');
}