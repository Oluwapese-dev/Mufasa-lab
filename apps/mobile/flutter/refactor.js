const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'lib', 'screens');
const files = [
  { file: 'dashboard_screen.dart', title: 'Dashboard', route: 'dashboard' },
  { file: 'orders_screen.dart', title: 'Orders', route: 'orders' },
  { file: 'scheduled_orders_screen.dart', title: 'Scheduled Orders', route: 'scheduled' },
  { file: 'overdue_orders_screen.dart', title: 'Overdue Deliveries', route: 'overdue' },
  { file: 'customers_screen.dart', title: 'Customers', route: 'customers' },
  { file: 'call_center_screen.dart', title: 'Call Center', route: 'call_center' }
];

for (const { file, title, route } of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Add imports
  if (!content.includes('dashboard_app_bar.dart')) {
    content = content.replace("import '../providers/theme_provider.dart';", "import '../providers/theme_provider.dart';\nimport '../widgets/dashboard_app_bar.dart';\nimport '../widgets/dashboard_drawer.dart';\nimport '../widgets/app_background.dart';");
  }

  // 1. Replace AppBar and Drawer
  // This regex matches from `appBar:` down to `extendBodyBehindAppBar: true,` followed by `body:`
  const appBarDrawerRegex = /appBar:\s*AppBar\([\s\S]*?(?:extendBodyBehindAppBar:\s*true,\s*)?body:/;
  
  const replacement = `appBar: DashboardAppBar(title: '${title}'),
      drawer: const DashboardDrawer(currentRoute: '${route}'),
      extendBodyBehindAppBar: true,
      body:`;
  
  content = content.replace(appBarDrawerRegex, replacement);

  // 2. Replace body: Container( ... Splash background ... ) with body: AppBackground(child: ...)
  // In Dashboard, it's `body: Container( ... child: SafeArea(`
  // We'll just replace the specific Container with AppBackground
  const containerRegex = /body:\s*Container\([\s\S]*?image:\s*const\s*AssetImage\('assets\/splash\.png'\),[\s\S]*?child:\s*SafeArea\(/;
  content = content.replace(containerRegex, "body: AppBackground(child: SafeArea(");
  
  // Same for other screens where the splash container is used.
  
  // 3. Replace dynamic text styles (Colors.white -> isDark ? Colors.white : Colors.black)
  // This is tricky because we only want to replace specific instances.
  // Actually, wait, let's just use `isDark ? Colors.white : Colors.black` instead of `Colors.white` inside `TextStyle(`
  content = content.replace(/color:\s*Colors\.white/g, 'color: isDark ? Colors.white : Colors.black');

  // We should also ensure `const` isn't preceding TextStyles that now have `isDark`
  content = content.replace(/const\s+TextStyle/g, 'TextStyle');
  content = content.replace(/const\s+Text\(/g, 'Text(');
  content = content.replace(/const\s+Center\(/g, 'Center(');
  content = content.replace(/const\s+Padding\(/g, 'Padding(');
  
  // Specific fix for "Call Center" header:
  content = content.replace("style: const TextStyle(", "style: TextStyle(");

  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Done!');
