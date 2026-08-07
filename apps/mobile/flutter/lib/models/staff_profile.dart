class StaffProfile {
  final String id;
  final String? fullName;
  final String? role;
  final String? email;
  final String? logisticsPartnerId;

  StaffProfile({
    required this.id,
    this.fullName,
    this.role,
    this.email,
    this.logisticsPartnerId,
  });

  factory StaffProfile.fromJson(Map<String, dynamic> json) {
    return StaffProfile(
      id: json['id'],
      fullName: json['full_name'],
      role: json['role'],
      email: json['email'],
      logisticsPartnerId: json['logistics_partner_id'],
    );
  }

  // RBAC Helpers based on web app logic
  bool hasAccess(String route) {
    if (role == 'SUPER_ADMIN' || role == 'ADMIN') return true;
    
    // Simplistic port of the web RBAC logic for phase 1
    switch (role) {
      case 'OPERATIONS_MANAGER':
        return ['dashboard', 'orders', 'customers', 'settings'].contains(route);
      case 'CALL_CENTER_AGENT':
      case 'CALL_CENTER_SUPERVISOR':
        return ['orders', 'customers', 'settings'].contains(route);
      case 'WAREHOUSE_MANAGER':
      case 'HUB_MANAGER':
        return ['settings'].contains(route); // Expanded in Phase 2
      case 'DELIVERY_DRIVER':
        return ['driver', 'settings'].contains(route);
      default:
        return route == 'settings';
    }
  }
}
