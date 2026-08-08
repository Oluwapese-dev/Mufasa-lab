class PartnerInventory {
  final String id;
  final String logisticsPartnerId;
  final String productId;
  final int stockQuantity;
  final int salesCount;
  final String status;
  final int minimumStockLevel;
  final String? batchNumber;
  final DateTime? lastRestockDate;
  final String? warehouseLocation;

  PartnerInventory({
    required this.id,
    required this.logisticsPartnerId,
    required this.productId,
    this.stockQuantity = 0,
    this.salesCount = 0,
    this.status = 'active',
    this.minimumStockLevel = 5,
    this.batchNumber,
    this.lastRestockDate,
    this.warehouseLocation,
  });

  factory PartnerInventory.fromJson(Map<String, dynamic> json) {
    return PartnerInventory(
      id: json['id'] ?? '',
      logisticsPartnerId: json['logistics_partner_id'] ?? '',
      productId: json['product_id'] ?? '',
      stockQuantity: json['stock_quantity'] ?? 0,
      salesCount: json['sales_count'] ?? 0,
      status: json['status'] ?? 'active',
      minimumStockLevel: json['minimum_stock_level'] ?? 5,
      batchNumber: json['batch_number'],
      lastRestockDate: json['last_restock_date'] != null 
          ? DateTime.tryParse(json['last_restock_date']) 
          : null,
      warehouseLocation: json['warehouse_location'],
    );
  }
}
