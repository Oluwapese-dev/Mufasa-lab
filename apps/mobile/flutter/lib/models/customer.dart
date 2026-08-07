class Customer {
  final String id;
  final String? firstName;
  final String? lastName;
  final String? email;
  final String? phone;
  final String? whatsapp;
  final String? address;
  final String? state;
  final String? status;
  final int? totalOrders;
  final double? lifetimeValue;
  final double? ltv;
  final String? lastOrderDate;
  final DateTime? createdAt;

  Customer({
    required this.id,
    this.firstName,
    this.lastName,
    this.email,
    this.phone,
    this.whatsapp,
    this.address,
    this.state,
    this.status,
    this.totalOrders,
    this.lifetimeValue,
    this.ltv,
    this.lastOrderDate,
    this.createdAt,
  });

  String get fullName => '${firstName ?? ''} ${lastName ?? ''}'.trim();

  factory Customer.fromJson(Map<String, dynamic> json) {
    return Customer(
      id: json['id'],
      firstName: json['first_name'],
      lastName: json['last_name'],
      email: json['email'],
      phone: json['phone'],
      whatsapp: json['whatsapp'],
      address: json['address'],
      state: json['state'],
      status: json['status'],
      totalOrders: json['total_orders'],
      lifetimeValue: json['lifetime_value']?.toDouble(),
      ltv: json['ltv']?.toDouble(),
      lastOrderDate: json['last_order_date'],
      createdAt:
          json['created_at'] != null
              ? DateTime.parse(json['created_at'])
              : null,
    );
  }
}
