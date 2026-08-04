import 'dart:io';

void main() {
  final directories = [
    Directory('lib/screens'),
    Directory('lib/widgets'),
  ];

  for (var dir in directories) {
    if (!dir.existsSync()) continue;
    
    final files = dir.listSync(recursive: true).whereType<File>().where((f) => f.path.endsWith('.dart'));
    
    for (var file in files) {
      if (file.path.contains('app_background.dart')) continue; 
      if (file.path.contains('glass_container.dart')) continue; 
      if (file.path.contains('splash_screen.dart')) continue;
      
      String content = file.readAsStringSync();
      bool changed = false;

      // Replace const TextStyle(color: Colors.white)
      if (content.contains('const TextStyle(color: Colors.white)')) {
        content = content.replaceAll('const TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }
      
      // Replace TextStyle(color: Colors.white)
      if (content.contains('TextStyle(color: Colors.white)')) {
        content = content.replaceAll('TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }

      // Replace color: Colors.white.withOpacity(
      if (content.contains('color: Colors.white.withOpacity(')) {
        content = content.replaceAll('color: Colors.white.withOpacity(', 'color: isDark ? Colors.white.withOpacity(');
        content = content.replaceAll(RegExp(r'color: isDark \? Colors\.white\.withOpacity\((.*?)\)'), r'color: isDark ? Colors.white.withOpacity() : Colors.black.withOpacity()');
        changed = true;
      }

      // Replace color: Colors.white,
      if (content.contains('color: Colors.white,')) {
        content = content.replaceAll('color: Colors.white,', 'color: isDark ? Colors.white : Colors.black,');
        changed = true;
      }

      // Replace color: Colors.white)
      if (content.contains('color: Colors.white)')) {
        content = content.replaceAll('color: Colors.white)', 'color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }
      
      // Replace dropdownColor: const Color(0xFF1E293B),
      if (content.contains('dropdownColor: const Color(0xFF1E293B),')) {
         content = content.replaceAll('dropdownColor: const Color(0xFF1E293B),', 'dropdownColor: isDark ? const Color(0xFF1E293B) : Colors.white,');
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
        print('Updated file');
      }
    }
  }
}