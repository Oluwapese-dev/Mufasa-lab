class InventoryItem {
  final String id;
  final String? partnerId; // Null means internal warehouse
  final String name;
  final String sku;
  final String? description;
  final int currentStock;
  final int minimumStockLevel;
  final double unitPrice;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  InventoryItem({
    required this.id,
    this.partnerId,
    required this.name,
    required this.sku,
    this.description,
    this.currentStock = 0,
    this.minimumStockLevel = 10,
    this.unitPrice = 0.0,
    this.createdAt,
    this.updatedAt,
  });

  factory InventoryItem.fromJson(Map<String, dynamic> json) {
    return InventoryItem(
      id: json['id'],
      partnerId: json['partner_id'],
      name: json['name'],
      sku: json['sku'],
      description: json['description'],
      currentStock: json['current_stock'] ?? 0,
      minimumStockLevel: json['minimum_stock_level'] ?? 10,
      unitPrice: (json['unit_price'] as num?)?.toDouble() ?? 0.0,
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'partner_id': partnerId,
      'name': name,
      'sku': sku,
      'description': description,
      'current_stock': currentStock,
      'minimum_stock_level': minimumStockLevel,
      'unit_price': unitPrice,
    };
  }
}