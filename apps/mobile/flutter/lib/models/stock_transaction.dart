class StockTransaction {
  final String id;
  final String itemId;
  final String transactionType; // 'IN', 'OUT', 'ADJUSTMENT'
  final int quantity;
  final String? notes;
  final DateTime? createdAt;
  final String? createdBy;

  StockTransaction({
    required this.id,
    required this.itemId,
    required this.transactionType,
    required this.quantity,
    this.notes,
    this.createdAt,
    this.createdBy,
  });

  factory StockTransaction.fromJson(Map<String, dynamic> json) {
    return StockTransaction(
      id: json['id'],
      itemId: json['item_id'],
      transactionType: json['transaction_type'],
      quantity: json['quantity'] ?? 0,
      notes: json['notes'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      createdBy: json['created_by'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'item_id': itemId,
      'transaction_type': transactionType,
      'quantity': quantity,
      'notes': notes,
      'created_by': createdBy,
    };
  }
}