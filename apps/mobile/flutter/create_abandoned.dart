import 'dart:io';

void main() {
  final overdueFile = File('lib/screens/overdue_orders_screen.dart');
  var content = overdueFile.readAsStringSync();
  content = content.replaceAll('Overdue Deliveries', 'Abandoned Orders');
  content = content.replaceAll('OverdueOrders', 'AbandonedOrders');
  content = content.replaceAll('_OverdueOrdersScreenState', '_AbandonedOrdersScreenState');
  content = content.replaceAll('overdue', 'abandoned');
  
  final abandonedFile = File('lib/screens/abandoned_orders_screen.dart');
  abandonedFile.writeAsStringSync(content);
  print('Created abandoned_orders_screen.dart');
}