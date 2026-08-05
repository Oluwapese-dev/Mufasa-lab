import 'customer.dart';
import 'order_item.dart';

class Order {
  final String id;
  final String? status;
  final double? totalAmount;
  final double? discount;
  final String? shippingAddress;
  final String? scheduledDate;
  final String? cancelReason;
  final String? followUpComment;
  final String? callRepName;
  final String? logisticsPartnerId;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final Customer? customer;
  final List<OrderItem> orderItems;

  Order({
    required this.id,
    this.status,
    this.totalAmount,
    this.discount,
    this.shippingAddress,
    this.scheduledDate,
    this.cancelReason,
    this.followUpComment,
    this.callRepName,
    this.logisticsPartnerId,
    this.createdAt,
    this.updatedAt,
    this.customer,
    this.orderItems = const [],
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'],
      status: json['status'],
      totalAmount: json['total_amount']?.toDouble(),
      discount: json['discount']?.toDouble(),
      shippingAddress: json['shipping_address'],
      scheduledDate: json['scheduled_date'],
      cancelReason: json['cancel_reason'],
      followUpComment: json['follow_up_comment'],
      callRepName: json['call_reps'] != null ? json['call_reps']['name'] : null,
      logisticsPartnerId: json['logistics_partner_id'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at']) : null,
      customer: json['customers'] != null ? Customer.fromJson(json['customers']) : null,
      orderItems: json['order_items'] != null
          ? (json['order_items'] as List).map((e) => OrderItem.fromJson(e)).toList()
          : [],
    );
  }
}

