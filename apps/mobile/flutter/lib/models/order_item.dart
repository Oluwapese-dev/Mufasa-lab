class OrderItem {
  final String id;
  final String? productName;
  final int quantity;
  final double? price;
  final double? totalPrice;

  OrderItem({
    required this.id,
    this.productName,
    required this.quantity,
    this.price,
    this.totalPrice,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      id: json['id'],
      productName: json['product_name'],
      quantity: json['quantity'] ?? 1,
      price: json['price']?.toDouble(),
      totalPrice: json['total_price']?.toDouble(),
    );
  }
}
