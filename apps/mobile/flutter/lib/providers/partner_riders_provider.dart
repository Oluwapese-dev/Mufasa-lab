import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'auth_provider.dart';
import 'realtime_provider.dart';

class Rider {
  final String id;
  final String name;
  final String? phone;
  final String status;

  Rider({
    required this.id,
    required this.name,
    this.phone,
    required this.status,
  });

  factory Rider.fromJson(Map<String, dynamic> json) {
    return Rider(
      id: json['id'],
      name: json['name'],
      phone: json['phone'],
      status: json['status'] ?? 'ACTIVE',
    );
  }
}

final partnerRidersProvider = StreamProvider<List<Rider>>((ref) async* {
  final client = Supabase.instance.client;

  Future<List<Rider>> fetch() async {
    final authProfile = await ref.read(authProfileProvider.future);
    final partnerId = authProfile.logisticsPartnerId;

    if (partnerId == null) return [];

    final response = await client
        .from('riders')
        .select()
        .eq('partner_id', partnerId)
        .order('created_at', ascending: false);

    return (response as List).map((json) => Rider.fromJson(json)).toList();
  }

  yield await fetch();

  try {
    final realtimeStream = client
        .from('riders')
        .stream(primaryKey: ['id']);

    await for (final _ in realtimeStream) {
      try {
        yield await fetch();
      } catch (_) {}
    }
  } catch (e) {
    print('Partner riders realtime subscription error: $e');
  }
});

class RiderActionNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  Future<void> addRider(String name, String phone) async {
    state = true;
    try {
      final authProfile = await ref.read(authProfileProvider.future);
      final partnerId = authProfile.logisticsPartnerId;
      if (partnerId == null) throw Exception("Not a partner");

      await Supabase.instance.client.from('riders').insert({
        'partner_id': partnerId,
        'name': name,
        'phone': phone,
        'status': 'ACTIVE'
      });

      ref.invalidate(partnerRidersProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }

  Future<void> updateRider(String id, String name, String phone) async {
    state = true;
    try {
      await Supabase.instance.client
          .from('riders')
          .update({'name': name, 'phone': phone})
          .eq('id', id);

      ref.invalidate(partnerRidersProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }

  Future<void> toggleRiderStatus(String id, String newStatus) async {
    state = true;
    try {
      await Supabase.instance.client
          .from('riders')
          .update({'status': newStatus})
          .eq('id', id);

      ref.invalidate(partnerRidersProvider);
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }

  Future<void> assignOrderToRider(String orderId, String riderId) async {
    state = true;
    try {
      await Supabase.instance.client
          .from('orders')
          .update({'rider_id': riderId})
          .eq('id', orderId);

      // Invalidate the deliveries provider to reflect changes on the card
      // We will need to invalidate the correct provider in the UI.
    } catch (e) {
      rethrow;
    } finally {
      state = false;
    }
  }
}

final riderActionProvider = NotifierProvider<RiderActionNotifier, bool>(() {
  return RiderActionNotifier();
});
