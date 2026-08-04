import 'dart:io';

void main() {
  final file = 'test/widget_test.dart';
  var f = File(file);
  if (!f.existsSync()) return;
  var content = f.readAsStringSync();
  content = content.replaceAll('MyApp()', 'MufasaApp()');
  f.writeAsStringSync(content);
}