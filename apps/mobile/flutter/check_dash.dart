import 'dart:io';

void main() {
  final file = File('lib/screens/dashboard_screen.dart');
  final lines = file.readAsStringSync().split('\n');
  for (var i in [38, 42, 238, 290]) {
    print('Line ${i + 1}: ${lines[i].trim()}');
  }
}
