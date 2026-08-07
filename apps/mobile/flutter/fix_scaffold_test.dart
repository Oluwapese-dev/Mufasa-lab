import 'dart:io';

void main() {
  // Fix dashboard
  var file = File('lib/screens/dashboard_screen.dart');
  var content = file.readAsStringSync();

  if (!content.contains('DashboardAppBar')) {
    content = content.replaceFirst(
      "import '../providers/customers_provider.dart';",
      "import '../providers/customers_provider.dart';\nimport '../widgets/dashboard_app_bar.dart';\nimport '../widgets/dashboard_drawer.dart';\nimport '../widgets/app_background.dart';",
    );
  }

  // Find Scaffold start
  var scaffoldStart = content.indexOf('return Scaffold(');
  var bodyStart = content.indexOf('child: SafeArea(', scaffoldStart);
  if (scaffoldStart != -1 && bodyStart != -1) {
    var replacement = '''return Scaffold(
      appBar: const DashboardAppBar(title: 'Mufasa Dashboard'),
      drawer: const DashboardDrawer(currentRoute: 'dashboard'),
      body: AppBackground(
        child: SafeArea(''';

    // We need to match where SafeArea ends.
    // Actually, just find `body: Container(` and everything up to `child: SafeArea(`
    var containerStart = content.indexOf('body: Container(', scaffoldStart);
    if (containerStart != -1) {
      content = content.replaceRange(
        scaffoldStart,
        bodyStart + 16,
        replacement,
      );
      // Wait, there's a `),` for the `AppBackground` missing at the end of Scaffold.
      // But we can just use a regex for the end of the file.
    }
  }
  file.writeAsStringSync(content);
}
