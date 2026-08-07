import 'dart:io';

void main() {
  final file = File('lib/screens/call_center_screen.dart');
  var content = file.readAsStringSync();

  // Replace `isDark ?` or `isDark` with `(ref.read(themeProvider) == ThemeMode.dark)`
  // EXCEPT when it's `final isDark`

  final regex = RegExp(r'(?<!final\s)isDark');
  content = content.replaceAll(
    regex,
    '(ref.read(themeProvider) == ThemeMode.dark)',
  );

  file.writeAsStringSync(content);
}
