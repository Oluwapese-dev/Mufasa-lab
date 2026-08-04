import 'dart:io';

void main() {
  final files = [
    'lib/screens/orders_screen.dart',
    'lib/screens/overdue_orders_screen.dart',
    'lib/screens/scheduled_orders_screen.dart',
    'lib/screens/abandoned_orders_screen.dart',
    'lib/screens/customers_screen.dart',
    'lib/screens/call_center_screen.dart'
  ];

  for (var file in files) {
    var f = File(file);
    if (!f.existsSync()) continue;
    var content = f.readAsStringSync();
    
    // Fix all const TextStyles with isDark
    content = content.replaceAllMapped(RegExp(r'const\s+TextStyle\([^)]*isDark[^)]*\)'), (match) {
      return match.group(0)!.replaceFirst('const ', '');
    });
    
    // Fix all const Centers with CircularProgressIndicator containing isDark
    content = content.replaceAllMapped(RegExp(r'const\s+Center\([^)]*isDark[^)]*\)'), (match) {
      return match.group(0)!.replaceFirst('const ', '');
    });

    // Fix _confirmDelete in customers_screen.dart
    if (file.contains('customers_screen.dart')) {
      if (content.contains('void _confirmDelete(Customer customer) {') && !content.contains('final isDark = Theme.of(context).brightness == Brightness.dark;')) {
        content = content.replaceFirst('void _confirmDelete(Customer customer) {', 'void _confirmDelete(Customer customer) {\n    final isDark = Theme.of(context).brightness == Brightness.dark;');
      }
      if (content.contains('Widget _sheetField(') && !content.contains('final isDark = Theme.of(context).brightness == Brightness.dark;', content.indexOf('Widget _sheetField('))) {
        content = content.replaceFirstMapped(RegExp(r'Widget _sheetField\([^)]*\)\s*\{'), (match) {
          return '${match.group(0)}\n    final isDark = Theme.of(context).brightness == Brightness.dark;';
        });
      }
    }

    f.writeAsStringSync(content);
    print('Fixed $file');
  }
}