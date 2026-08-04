import 'dart:io';

void main() {
  final files = [
    'lib/screens/orders_screen.dart',
    'lib/screens/overdue_orders_screen.dart',
    'lib/screens/scheduled_orders_screen.dart',
    'lib/screens/abandoned_orders_screen.dart',
    'lib/screens/customers_screen.dart'
  ];

  for (final path in files) {
    final file = File(path);
    if (!file.existsSync()) {
      print('Skipping $path');
      continue;
    }
    
    var content = file.readAsStringSync();
    var changed = false;

    // Handle TextStyle(color: Colors.white)
    if (content.contains('TextStyle(color: Colors.white)')) {
      content = content.replaceAll('TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
      changed = true;
    }
    if (content.contains('const TextStyle(color: Colors.white)')) {
      content = content.replaceAll('const TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
      changed = true;
    }

    // Handle color: Colors.white,
    if (content.contains('color: Colors.white,')) {
      content = content.replaceAll('color: Colors.white,', 'color: isDark ? Colors.white : Colors.black,');
      changed = true;
    }
    if (content.contains('color: Colors.white)')) {
      content = content.replaceAll('color: Colors.white)', 'color: isDark ? Colors.white : Colors.black)');
      changed = true;
    }

    // Handle color: Colors.white.withOpacity(0.x)
    final opacityRegExp = RegExp(r'color:\s*Colors\.white\.withOpacity\(([^)]+)\)');
    if (opacityRegExp.hasMatch(content)) {
      content = content.replaceAllMapped(opacityRegExp, (match) {
         return 'color: isDark ? Colors.white.withOpacity(${match.group(1)}) : Colors.black.withOpacity(${match.group(1)})';
      });
      changed = true;
    }

    // Handle dropdown Color
    if (content.contains('dropdownColor: const Color(0xFF1E293B)')) {
      content = content.replaceAll('dropdownColor: const Color(0xFF1E293B)', 'dropdownColor: isDark ? const Color(0xFF1E293B) : Colors.white');
      changed = true;
    }

    if (changed) {
      if (!content.contains('final isDark =')) {
        if (content.contains('Widget build(BuildContext context) {')) {
           content = content.replaceAll('Widget build(BuildContext context) {', 'Widget build(BuildContext context) {\n    final isDark = Theme.of(context).brightness == Brightness.dark;');
        } else if (content.contains('Widget build(BuildContext context, WidgetRef ref) {')) {
           content = content.replaceAll('Widget build(BuildContext context, WidgetRef ref) {', 'Widget build(BuildContext context, WidgetRef ref) {\n    final themeMode = ref.watch(themeProvider);\n    final isDark = themeMode == ThemeMode.dark;');
        }
      }
      file.writeAsStringSync(content);
      print('Fixed colors in $path');
    }
  }
}