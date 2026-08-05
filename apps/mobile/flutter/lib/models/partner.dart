class Partner {
  final String id;
  final String name;
  final String? contactEmail;
  final String? contactPhone;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  Partner({
    required this.id,
    required this.name,
    this.contactEmail,
    this.contactPhone,
    this.createdAt,
    this.updatedAt,
  });

  factory Partner.fromJson(Map<String, dynamic> json) {
    return Partner(
      id: json['id'],
      name: json['name'],
      contactEmail: json['contact_email'],
      contactPhone: json['contact_phone'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'contact_email': contactEmail,
      'contact_phone': contactPhone,
    };
  }
}