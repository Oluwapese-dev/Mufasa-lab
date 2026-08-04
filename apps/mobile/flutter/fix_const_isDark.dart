import 'dart:io';

void main() {
  final files = [
    'lib/screens/overdue_orders_screen.dart',
    'lib/screens/scheduled_orders_screen.dart',
    'lib/screens/abandoned_orders_screen.dart',
  ];

  for (var file in files) {
    var f = File(file);
    if (!f.existsSync()) continue;
    var content = f.readAsStringSync();
    var changed = false;
    
    // Fix const Text(...isDark...)
    var lines = content.split('\n');
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].contains('const ') && lines[i].contains('isDark')) {
        lines[i] = lines[i].replaceAll('const Text(', 'Text(');
        lines[i] = lines[i].replaceAll('const Center(', 'Center(');
        lines[i] = lines[i].replaceAll('const TextStyle(', 'TextStyle(');
        lines[i] = lines[i].replaceAll('const CircularProgressIndicator(', 'CircularProgressIndicator(');
        changed = true;
      }
    }
    
    if (changed) {
      f.writeAsStringSync(lines.join('\n'));
      print('Fixed $file');
    } else {
      print('No changes needed for $file');
    }
  }
}