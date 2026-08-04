import 'dart:io';

void main() {
  final files = [
    'lib/screens/orders_screen.dart',
    'lib/screens/overdue_orders_screen.dart',
    'lib/screens/scheduled_orders_screen.dart',
    'lib/screens/abandoned_orders_screen.dart'
  ];
  for (var file in files) {
    var f = File(file);
    if (!f.existsSync()) continue;
    var content = f.readAsStringSync();
    if (content.contains('Widget _infoBlock(')) {
      content = content.replaceFirst('Widget _infoBlock(IconData icon, String label, String value) {', 'Widget _infoBlock(IconData icon, String label, String value) {\n    final isDark = Theme.of(context).brightness == Brightness.dark;');
      f.writeAsStringSync(content);
      print('Fixed _infoBlock in $file');
    }
  }
}