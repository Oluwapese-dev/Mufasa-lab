import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class AuditLog {
  final String id;
  final String userEmail;
  final String role;
  final String actionType;
  final String entity;
  final String description;
  final DateTime createdAt;

  AuditLog({
    required this.id,
    required this.userEmail,
    required this.role,
    required this.actionType,
    required this.entity,
    required this.description,
    required this.createdAt,
  });

  factory AuditLog.fromJson(Map<String, dynamic> json) {
    return AuditLog(
      id: json['id'],
      userEmail: json['user_email'],
      role: json['role'],
      actionType: json['action_type'],
      entity: json['entity'],
      description: json['description'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }
}

final auditLogsProvider =
    AsyncNotifierProvider<AuditLogsNotifier, List<AuditLog>>(() {
      return AuditLogsNotifier();
    });

class AuditLogsNotifier extends AsyncNotifier<List<AuditLog>> {
  @override
  Future<List<AuditLog>> build() async {
    final response = await Supabase.instance.client
        .from('audit_logs')
        .select()
        .order('created_at', ascending: false)
        .limit(100);

    return (response as List).map((json) => AuditLog.fromJson(json)).toList();
  }
}
