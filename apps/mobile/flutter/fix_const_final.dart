import 'dart:io';

void main() {
  final files = [
    'lib/screens/customers_screen.dart',
    'lib/screens/orders_screen.dart',
    'lib/screens/overdue_orders_screen.dart',
    'lib/screens/scheduled_orders_screen.dart',
    'lib/screens/abandoned_orders_screen.dart',
    'lib/screens/call_center_screen.dart',
  ];

  for (var file in files) {
    var f = File(file);
    if (!f.existsSync()) continue;
    var content = f.readAsStringSync();
    
    var lines = content.split('\n');
    var changed = false;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].contains('isDark')) {
        // Remove any const keyword before widgets on lines that use isDark
        var original = lines[i];
        lines[i] = lines[i].replaceAll('const TextStyle(', 'TextStyle(');
        lines[i] = lines[i].replaceAll('const Text(', 'Text(');
        lines[i] = lines[i].replaceAll('const Center(', 'Center(');
        lines[i] = lines[i].replaceAll('const CircularProgressIndicator(', 'CircularProgressIndicator(');
        lines[i] = lines[i].replaceAll('const Icon(', 'Icon(');
        if (lines[i] != original) changed = true;
      }
    }
    
    if (changed) {
      f.writeAsStringSync(lines.join('\n'));
      print('Fixed const issues in $file');
    } else {
      print('No const issues in $file');
    }
  }
}