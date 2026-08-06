import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:http/http.dart' as http;
import '../models/staff_profile.dart';

final staffManagementProvider = StateNotifierProvider<StaffManagementNotifier, AsyncValue<List<StaffProfile>>>((ref) {
  return StaffManagementNotifier();
});

class StaffManagementNotifier extends StateNotifier<AsyncValue<List<StaffProfile>>> {
  StaffManagementNotifier() : super(const AsyncValue.loading()) {
    fetchStaff();
  }

  Future<void> fetchStaff() async {
    state = const AsyncValue.loading();
    try {
      final response = await Supabase.instance.client
          .from('staff_profiles')
          .select('*, logistics_partners(company_name)')
          .order('full_name', ascending: true);
      
      final staff = (response as List).map((json) => StaffProfile.fromJson(json)).toList();
      state = AsyncValue.data(staff);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  String get _apiBaseUrl {
    if (kIsWeb) {
      if (Uri.base.host == 'localhost') {
        return 'http://localhost:3001';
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
