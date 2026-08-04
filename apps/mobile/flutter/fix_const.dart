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
    if (content.contains('const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ?')) {
      content = content.replaceAll('const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ?', 'TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ?');
      f.writeAsStringSync(content);
      print('Fixed const TextStyle in $file');
    }
  }
}