import 'dart:io';

void main() {
  final file = File('lib/screens/call_center_screen.dart');
  var content = file.readAsStringSync();
  
  // We want to replace `Colors.white` inside `_buildCallCenterCard` with `(isDark ? Colors.white : Colors.black)`.
  // First, isolate `_buildCallCenterCard`.
  final startIndex = content.indexOf('Widget _buildCallCenterCard(');
  if (startIndex != -1) {
    final endIndex = content.indexOf('Widget _buildStatCard(', startIndex);
    if (endIndex != -1) {
      var cardMethod = content.substring(startIndex, endIndex);
      
      cardMethod = cardMethod.replaceAll(
        'color: Colors.white,', 
        'color: isDark ? Colors.white : Colors.black,'
      );
      cardMethod = cardMethod.replaceAll(
        'color: Colors.white)', 
        'color: isDark ? Colors.white : Colors.black)'
      );
      
      final regex = RegExp(r'color:\s*Colors\.white\.withOpacity\((.*?)\)');
      cardMethod = cardMethod.replaceAllMapped(regex, (match) {
        final opacity = match.group(1);
        return 'color: isDark ? Colors.white.withValues(alpha: $opacity) : Colors.black.withValues(alpha: $opacity)';
      });
      
      final regex2 = RegExp(r'color:\s*Colors\.white\.withValues\(alpha:\s*(.*?)\)');
      cardMethod = cardMethod.replaceAllMapped(regex2, (match) {
        final alpha = match.group(1);
        return 'color: isDark ? Colors.white.withValues(alpha: $alpha) : Colors.black.withValues(alpha: $alpha)';
      });
      
      content = content.replaceRange(startIndex, endIndex, cardMethod);
    }
  }

  // Also inside `build` method.
  final buildStart = content.indexOf('Widget build(BuildContext context) {');
  if (buildStart != -1) {
     final buildEnd = content.indexOf('Widget _buildCallCenterCard(', buildStart);
     if (buildEnd != -1) {
       var buildMethod = content.substring(buildStart, buildEnd);
       buildMethod = buildMethod.replaceAll(
         'color: Colors.white,', 
         'color: isDark ? Colors.white : Colors.black,'
       );
       final regex = RegExp(r'color:\s*Colors\.white\.withOpacity\((.*?)\)');
       buildMethod = buildMethod.replaceAllMapped(regex, (match) {
         final opacity = match.group(1);
         return 'color: isDark ? Colors.white.withValues(alpha: $opacity) : Colors.black.withValues(alpha: $opacity)';
       });
       content = content.replaceRange(buildStart, buildEnd, buildMethod);
     }
  }

  file.writeAsStringSync(content);
}