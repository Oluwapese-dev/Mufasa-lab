import 'dart:io';

void main() {
  final files = [
    'lib/screens/call_center_screen.dart',
    'lib/screens/dashboard_screen.dart',
  ];

  for (var file in files) {
    var f = File(file);
    if (!f.existsSync()) continue;
    var content = f.readAsStringSync();

    // Replace color: Colors.white, with color: isDark ? Colors.white : Colors.black,
    content = content.replaceAll(
      'color: Colors.white,',
      'color: isDark ? Colors.white : Colors.black,',
    );

    // Also handle Cases with missing commas
    content = content.replaceAll(
      'color: Colors.white)',
      'color: isDark ? Colors.white : Colors.black)',
    );

    // Replace color: Colors.white.withOpacity(X)
    final regex = RegExp(r'color:\s*Colors\.white\.withOpacity\((.*?)\)');
    content = content.replaceAllMapped(regex, (match) {
      final opacity = match.group(1);
      return 'color: isDark ? Colors.white.withValues(alpha: $opacity) : Colors.black.withValues(alpha: $opacity)';
    });

    // Also replace already migrated withValues
    final regex2 = RegExp(
      r'color:\s*Colors\.white\.withValues\(alpha:\s*(.*?)\)',
    );
    content = content.replaceAllMapped(regex2, (match) {
      final alpha = match.group(1);
      return 'color: isDark ? Colors.white.withValues(alpha: $alpha) : Colors.black.withValues(alpha: $alpha)';
    });

    f.writeAsStringSync(content);
    print('Fixed colors in $file');
  }
}
