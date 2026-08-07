import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class UserAuthProfile {
  final String? role;
  final String? callRepId;
  final String? logisticsPartnerId;
  final bool isAllAccess;

  UserAuthProfile({this.role, this.callRepId, this.logisticsPartnerId, this.isAllAccess = false});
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

    final role = profileRes?['role']?.toString().toUpperCase() ?? 'CALL_CENTER_AGENT';
    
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
      final repRes = await Supabase.instance.client
          .from('call_reps')
          .select('id')
          .eq('auth_user_id', user.id)
          .maybeSingle();
      callRepId = repRes?['id'] as String?;
    }

    final logisticsPartnerId = profileRes?['logistics_partner_id'] as String?;

    // If not linked via staff_profiles, check if this user IS a partner directly
    String? resolvedPartnerId = logisticsPartnerId;
    if (resolvedPartnerId == null) {
      final partnerRes = await Supabase.instance.client
          .from('logistics_partners')
          .select('id')
          .eq('auth_user_id', user.id)
          .maybeSingle();
      resolvedPartnerId = partnerRes?['id'] as String?;
    }

    return UserAuthProfile(
      role: role,
      callRepId: callRepId,
      logisticsPartnerId: resolvedPartnerId,
      isAllAccess: isAllAccess,
    );
  } catch (e) {
    return UserAuthProfile(role: 'CALL_CENTER_AGENT');
  }
});
