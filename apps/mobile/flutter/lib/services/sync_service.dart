import 'dart:convert';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'local_database_service.dart';

class SyncService {
  static final SyncService _instance = SyncService._internal();
  factory SyncService() => _instance;
  SyncService._internal();

  final _localDb = LocalDatabaseService();
  bool _isSyncing = false;

  void initialize() {
    Connectivity().onConnectivityChanged.listen((
      List<ConnectivityResult> results,
    ) {
      if (results.contains(ConnectivityResult.mobile) ||
          results.contains(ConnectivityResult.wifi)) {
        _syncPendingActions();
      }
    });
  }

  Future<bool> hasInternet() async {
    final results = await Connectivity().checkConnectivity();
    return results.contains(ConnectivityResult.mobile) ||
        results.contains(ConnectivityResult.wifi);
  }

  Future<void> _syncPendingActions() async {
    if (_isSyncing) return;
    _isSyncing = true;

    try {
      final actions = await _localDb.getPendingActions();
      if (actions.isEmpty) {
        _isSyncing = false;
        return;
      }

      final client = Supabase.instance.client;

      for (var action in actions) {
        final id = action['id'] as int;
        final type = action['action_type'] as String;
        final payload = jsonDecode(action['payload'] as String);

        try {
          if (type == 'ADJUST_STOCK') {
            // Re-fetch current stock from Supabase to prevent conflicts
            final productId = payload['product_id'];
            final adjustType = payload['type'];
            final quantity = payload['quantity'];
            final notes = payload['notes'];

            final productRes =
                await client
                    .from('products')
                    .select('stock_quantity')
                    .eq('id', productId)
                    .single();

            final hubStock = productRes['stock_quantity'] as int;
            final newStock =
                adjustType == 'IN' ? hubStock + quantity : hubStock - quantity;

            await client
                .from('products')
                .update({'stock_quantity': newStock})
                .eq('id', productId);

            await client.from('inventory_movements').insert({
              'product_id': productId,
              'type': adjustType,
              'quantity': quantity,
              'location': 'HUB',
              'reference': notes ?? 'Offline Sync Adjustment',
            });
          }

          // Mark as done
          await _localDb.markActionCompleted(id);
        } catch (e) {
          print('Failed to sync action $id: $e');
          await _localDb.markActionFailed(id);
        }
      }
    } finally {
      _isSyncing = false;
    }
  }
}
