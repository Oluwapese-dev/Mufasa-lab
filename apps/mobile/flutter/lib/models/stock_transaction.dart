class StockTransaction {
  final String? id;
  final String itemId;
  final String? transferToItemId;
  final String transactionType; // IN, OUT, ADJUSTMENT, TRANSFER
  final int quantity;
  final String? notes;
  final DateTime? createdAt;
  final String? createdBy;

  StockTransaction({
    this.id,
    required this.itemId,
    this.transferToItemId,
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
      transferToItemId: json['transfer_to_item_id'],
      transactionType: json['transaction_type'],
      quantity: json['quantity'] ?? 0,
      notes: json['notes'],
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      createdBy: json['created_by'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
      'item_id': itemId,
      if (transferToItemId != null) 'transfer_to_item_id': transferToItemId,
      'transaction_type': transactionType,
      'quantity': quantity,
      'notes': notes,
      if (createdBy != null) 'created_by': createdBy,
    };
  }
}