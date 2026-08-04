import 'customer.dart';

class Order {
  final String id;
  final String? status;
  final double? totalAmount;
  final DateTime? createdAt;
  final Customer? customer;

  Order({
    required this.id,
    this.status,
    this.totalAmount,
    this.createdAt,
    this.customer,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'],
      status: json['status'],
      totalAmount: json['total_amount']?.toDouble(),
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      customer: json['customers'] != null ? Customer.fromJson(json['customers']) : null,
    );
  }
}
