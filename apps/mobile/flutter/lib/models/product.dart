class Product {
  final String id;
  final String name;
  final String? sku;
  final String? description;
  final int stockQuantity;
  final double? salePrice;
  final double? costPrice;
  final bool? isActive;
  final String? category;
  final String? type;
  final int? contentQuantity;
  final String? imageUrl;

  Product({
    required this.id,
    required this.name,
    this.sku,
    this.description,
    this.stockQuantity = 0,
    this.salePrice,
    this.costPrice,
    this.isActive = true,
    this.category,
    this.type,
    this.contentQuantity,
    this.imageUrl,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'],
      name: json['name'],
      sku: json['sku'],
      description: json['description'],
      stockQuantity: json['stock_quantity'] ?? 0,
      salePrice: (json['sale_price'] as num?)?.toDouble(),
      costPrice: (json['cost_price'] as num?)?.toDouble(),
      isActive: json['is_active'] ?? true,
      category: json['category'],
      type: json['type'],
      contentQuantity: json['content_quantity'],
      imageUrl: json['image_url'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (id.isNotEmpty) 'id': id,
      'name': name,
      'sku': sku,
      'description': description,
      'stock_quantity': stockQuantity,
      'sale_price': salePrice,
      'cost_price': costPrice,
      'is_active': isActive,
      'category': category,
      'type': type,
      'content_quantity': contentQuantity,
      'image_url': imageUrl,
    };
  }
}
