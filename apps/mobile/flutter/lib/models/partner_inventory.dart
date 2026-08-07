class PartnerInventory {
  final String id;
  final String logisticsPartnerId;
  final String productId;
  final int stockQuantity;

  PartnerInventory({
    required this.id,
    required this.logisticsPartnerId,
    required this.productId,
    this.stockQuantity = 0,
  });

  factory PartnerInventory.fromJson(Map<String, dynamic> json) {
    return PartnerInventory(
      id: json['id'],
      logisticsPartnerId: json['logistics_partner_id'],
      productId: json['product_id'],
      stockQuantity: json['stock_quantity'] ?? 0,
    );
  }
}
