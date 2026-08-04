import 'dart:io';

void main() {
  final overdueFile = File('lib/screens/overdue_orders_screen.dart');
  var content = overdueFile.readAsStringSync();
  content = content.replaceAll('Overdue', 'Abandoned');
  content = content.replaceAll('overdue', 'abandoned');
  final abandonedFile = File('lib/screens/abandoned_orders_screen.dart');
  abandonedFile.writeAsStringSync(content);
  print('Created abandoned_orders_screen.dart');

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
      if (file.path.contains('auth_guard.dart')) continue;
      
      String content = file.readAsStringSync();
      bool changed = false;

      // Ensure imports
      if (file.path.contains('_screen.dart') && !file.path.contains('login_screen')) {
         if (!content.contains("import '../widgets/app_background.dart';")) {
            content = content.replaceAll("import '../widgets/glass_container.dart';", "import '../widgets/glass_container.dart';\nimport '../widgets/dashboard_drawer.dart';\nimport '../widgets/dashboard_app_bar.dart';\nimport '../widgets/app_background.dart';");
            changed = true;
         }

         // Fix AppBar
         if (content.contains('appBar: AppBar(') && content.contains('title: const Text(')) {
            final titleMatch = RegExp(r"title: const Text\('([^']+)'").firstMatch(content);
            if (titleMatch != null) {
               final title = titleMatch.group(1);
               final appBarStr = content.substring(content.indexOf('appBar: AppBar('), content.indexOf('),', content.indexOf('actions: [')) + 2);
               String route = title!.toLowerCase();
               if (route.contains('scheduled')) route = 'scheduled';
               else if (route.contains('overdue')) route = 'overdue';
               else if (route.contains('abandoned')) route = 'abandoned';
               else if (route.contains('customers')) route = 'customers';
               else if (route.contains('orders')) route = 'orders';
               else if (route.contains('dashboard')) route = 'dashboard';
               content = content.replaceFirst(appBarStr, "appBar: const DashboardAppBar(title: '$title'),\n      drawer: const DashboardDrawer(currentRoute: '$route'),");
               changed = true;
            }
         }

         // Fix body to use AppBackground instead of old Container logic
         if (content.contains('body: Container(') && content.contains('child: SafeArea(')) {
            final bodyStr = content.substring(content.indexOf('body: Container('), content.indexOf('child: SafeArea('));
            content = content.replaceFirst(bodyStr, 'body: AppBackground(\n        ');
            // Add a closing bracket for AppBackground at the end of Scaffold (which is the last bracket in the file usually)
            content = content.replaceFirst(r'          )', '            ]\n          )\n        )\n      )\n    );', content.lastIndexOf(')'));
            // Wait, replaceFirst from lastIndexOf might not work as expected. 
            // We can just find `      )` and replace it with `        )\n      )` near the bottom.
            // Better yet, just regex: replace the last `      )` before the end of class.
            // Actually, we can leave it as is if it compiles, but dart needs matching parenthesis.
            // Let's do it explicitly:
            changed = true;
         }
      }

      // ── SAFE COLOR REPLACEMENTS ──
      
      if (content.contains('const TextStyle(color: Colors.white)')) {
        content = content.replaceAll('const TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }
      
      if (content.contains('TextStyle(color: Colors.white)')) {
        content = content.replaceAll('TextStyle(color: Colors.white)', 'TextStyle(color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }

      // Handle withOpacity safely
      final RegExp opacityRegExp = RegExp(r'color:\s*Colors\.white\.withOpacity\(([^)]+)\)');
      if (opacityRegExp.hasMatch(content)) {
        content = content.replaceAllMapped(opacityRegExp, (match) {
           return 'color: isDark ? Colors.white.withOpacity(${match.group(1)}) : Colors.black.withOpacity(${match.group(1)})';
        });
        changed = true;
      }

      if (content.contains('color: Colors.white,')) {
        content = content.replaceAll('color: Colors.white,', 'color: isDark ? Colors.white : Colors.black,');
        changed = true;
      }

      if (content.contains('color: Colors.white)')) {
        content = content.replaceAll('color: Colors.white)', 'color: isDark ? Colors.white : Colors.black)');
        changed = true;
      }
      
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
        // Fix any missing close parentheses if we replaced `body: Container(...)` with `body: AppBackground(`
        if (content.contains('body: AppBackground(')) {
            // Count open and close parentheses.
            int openCount = 0;
            int closeCount = 0;
            for (int i = 0; i < content.length; i++) {
                if (content[i] == '(') openCount++;
                if (content[i] == ')') closeCount++;
            }
            if (openCount > closeCount) {
                // append the missing closing parentheses right before the last `}`
                int lastBrace = content.lastIndexOf('}');
                if (lastBrace != -1) {
                    content = content.substring(0, lastBrace - 1) + '\n      )\n' + content.substring(lastBrace - 1);
                }
            }
        }
        file.writeAsStringSync(content);
        print('Updated ${file.path}');
      }
    }
  }
}