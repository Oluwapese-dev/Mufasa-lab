import 'dart:io';

void main() {
  final fixes = {
    'lib/screens/abandoned_orders_screen.dart': 284,
    'lib/screens/orders_screen.dart': 299,
    'lib/screens/overdue_orders_screen.dart': 284,
    'lib/screens/scheduled_orders_screen.dart': 325,
  };

  for (var entry in fixes.entries) {
    var f = File(entry.key);
    if (!f.existsSync()) continue;
    var lines = f.readAsStringSync().split('\n');
    var lineIdx = entry.value - 1;
    if (lineIdx < lines.length && lines[lineIdx].contains('const Row(children:')) {
      lines[lineIdx] = lines[lineIdx].replaceFirst('const Row(children:', 'Row(children:');
      f.writeAsStringSync(lines.join('\n'));
      print('Fixed line ${entry.value} in ${entry.key}');
    } else {
      print('Line ${entry.value} in ${entry.key} did not match: ${lines[lineIdx].trim()}');
    }
  }
}