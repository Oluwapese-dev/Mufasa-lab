import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:http/http.dart' as http;
import '../models/staff_profile.dart';
import 'realtime_provider.dart';

final staffManagementProvider = AsyncNotifierProvider<StaffManagementNotifier, List<StaffProfile>>(() {
  return StaffManagementNotifier();
});

class StaffManagementNotifier extends AsyncNotifier<List<StaffProfile>> {
  @override
  Future<List<StaffProfile>> build() async {
    final client = Supabase.instance.client;

    final subscription = client
        .from('staff_profiles')
        .stream(primaryKey: ['id'])
        .listen(
          (_) async {
            try {
              final freshData = await _fetchStaff();
              state = AsyncData(freshData);
            } catch (_) {}
          },
          onError: (err) {
            // Gracefully catch realtime subscription errors (e.g. realtime disabled)
            print('Staff realtime stream error: $err');
          },
        );

    ref.onDispose(() {
      subscription.cancel();
    });

    return _fetchStaff();
  }

  Future<List<StaffProfile>> _fetchStaff() async {
    final response = await Supabase.instance.client
        .from('staff_profiles')
        .select('*, logistics_partners!logistics_partner_id(company_name)')
        .order('full_name', ascending: true);
    
    return (response as List).map((json) => StaffProfile.fromJson(json)).toList();
  }

  Future<void> fetchStaff() async {
    state = const AsyncLoading();
    try {
      final staff = await _fetchStaff();
      state = AsyncData(staff);
    } catch (e, stack) {
      state = AsyncError(e, stack);
    }
  }

  String get _apiBaseUrl {
    if (kIsWeb) {
      if (Uri.base.host == 'localhost') {
        return 'https://mufasa-lab.vercel.app'; // Point to production backend for local testing
      }
      return Uri.base.origin;
    }
    return 'https://mufasa-lab.vercel.app';
  }

  Future<void> createStaff({
    required String fullName,
    required String email,
    required String password,
    required String role,
    String? logisticsPartnerId,
  }) async {
    final url = Uri.parse('$_apiBaseUrl/api/staff/create');
    final response = await http.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'fullName': fullName,
        'email': email,
        'password': password,
        'role': role,
        'logisticsPartnerId': logisticsPartnerId,
      }),
    );

    if (response.statusCode != 200) {
      final body = jsonDecode(response.body);
      throw Exception(body['error'] ?? 'Failed to create staff account');
    }
    
    // Refresh the list
    await fetchStaff();
  }

  Future<void> updateRoleAndHub(String id, String role, String? partnerId) async {
    await Supabase.instance.client
        .from('staff_profiles')
        .update({
          'role': role,
          'logistics_partner_id': partnerId,
        })
        .eq('id', id);
    
    // Refresh the list
    await fetchStaff();
  }

  Future<void> deleteStaff(String id) async {
    // We only delete from staff_profiles (soft disable). Actually deleting auth user requires Admin API.
    // Setting role to null effectively revokes access.
    await Supabase.instance.client
        .from('staff_profiles')
        .update({'role': null})
        .eq('id', id);
    
    await fetchStaff();
  }
}
