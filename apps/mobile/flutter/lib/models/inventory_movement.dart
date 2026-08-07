class InventoryMovement {
  final String id;
  final String productId;
  final String productName;
  final String type; // IN, OUT, TRANSFER, ADJUSTMENT
  final int quantity;
  final String? location;
  final String? reference;
  final DateTime createdAt;

  InventoryMovement({
    required this.id,
    required this.productId,
    required this.productName,
    required this.type,
    required this.quantity,
    this.location,
    this.reference,
    required this.createdAt,
  });

  factory InventoryMovement.fromJson(Map<String, dynamic> json) {
    return InventoryMovement(
      id: json['id'],
      productId: json['product_id'],
      productName: json['products']?['name'] ?? 'Unknown Product',
      type: json['type'],
      quantity: json['quantity'],
      location: json['location'],
      reference: json['reference'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }
}
