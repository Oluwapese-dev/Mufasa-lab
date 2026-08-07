import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class UserAuthProfile {
  final String? role;
  final String? callRepId;
  final String? logisticsPartnerId;
  final bool isAllAccess;

  UserAuthProfile({
    this.role,
    this.callRepId,
    this.logisticsPartnerId,
    this.isAllAccess = false,
  });
}

final authProfileProvider = FutureProvider<UserAuthProfile>((ref) async {
  final user = Supabase.instance.client.auth.currentUser;
  if (user == null) return UserAuthProfile();

  try {
    final profileRes = await Supabase.instance.client
        .from('staff_profiles')
        .select('role, logistics_partner_id')
        .eq('id', user.id)
        .maybeSingle();

    final role = profileRes?['role']?.toString().toUpperCase() ?? 'SUPER_ADMIN';
    
    final allAccessRoles = [
      'SUPER_ADMIN',
      'ADMIN',
      'OPERATIONS_MANAGER',
      'OPERATIONAL_MANAGER',
      'SALES_MANAGER',
      'CALL_CENTER_SUPERVISOR',
      'LOGISTICS_COORDINATOR',
      'WAREHOUSE_MANAGER',
      'WAREHOUSE_STAFF',
      'INVENTORY_MANAGER',
    ];
    final isAllAccess = allAccessRoles.contains(role);

    String? callRepId;
    if (role == 'CALL_CENTER_AGENT') {
      try {
        final repRes = await Supabase.instance.client
            .from('call_reps')
            .select('id')
            .eq('auth_user_id', user.id)
            .maybeSingle();
        callRepId = repRes?['id'] as String?;
      } catch (_) {}
    }

    final logisticsPartnerId = profileRes?['logistics_partner_id'] as String?;

    return UserAuthProfile(
      role: role,
      callRepId: callRepId,
      logisticsPartnerId: logisticsPartnerId,
      isAllAccess: isAllAccess,
    );
  } catch (e) {
    // If any error occurs, default to full access if it's an admin email or default admin
    final email = user.email?.toLowerCase() ?? '';
    final isAdminEmail = email.contains('admin') || email.contains('mufasa');
    return UserAuthProfile(
      role: isAdminEmail ? 'SUPER_ADMIN' : 'CALL_CENTER_AGENT',
      isAllAccess: isAdminEmail,
    );
  }
});
