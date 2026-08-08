import 'package:flutter/material.dart';
import '../models/product.dart';
import '../models/partner_inventory.dart';
import '../widgets/glass_container.dart';
import '../widgets/stock_recall_modal.dart';

class PartnerItemCard extends StatefulWidget {
  final PartnerInventory inventory;
  final Product product;
  final bool isDark;
  final bool isMobile;
  final bool showRecallButton;
  final VoidCallback? onRestockTap;

  const PartnerItemCard({
    super.key,
    required this.inventory,
    required this.product,
    required this.isDark,
    required this.isMobile,
    this.showRecallButton = false,
    this.onRestockTap,
  });

  @override
  State<PartnerItemCard> createState() => _PartnerItemCardState();
}

class _PartnerItemCardState extends State<PartnerItemCard> {
  bool _isHovered = false;

  @override
  Widget build(BuildContext context) {
    final isLowStock = widget.inventory.stockQuantity < 10;
    
    return MouseRegion(
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        transform: Matrix4.translationValues(0, _isHovered ? -5 : 0, 0),
        child: GlassContainer(
          padding: EdgeInsets.all(widget.isMobile ? 16.0 : 20.0),
          borderRadius: BorderRadius.circular(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: isLowStock ? Colors.redAccent.withValues(alpha: 0.2) : Colors.green.withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      isLowStock ? 'Low Stock' : 'In Stock',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isLowStock ? Colors.redAccent : Colors.green),
                    ),
                  ),
                  if (widget.product.sku != null)
                    Expanded(
                      child: Text(
                        'SKU: ${widget.product.sku}', 
                        textAlign: TextAlign.right,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: widget.isDark ? Colors.white54 : Colors.black54, fontSize: 12),
                      ),
                    ),
                ],
              ),
              if (widget.product.imageUrl != null && widget.product.imageUrl!.isNotEmpty)
                Expanded(
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8.0),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.network(
                          widget.product.imageUrl!,
                          fit: BoxFit.contain,
                          errorBuilder: (context, error, stackTrace) => Icon(Icons.broken_image, size: 40, color: widget.isDark ? Colors.white24 : Colors.black26),
                        ),
                      ),
                    ),
                  ),
                )
              else
                const Spacer(),
              Text(
                widget.product.name, 
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: widget.isMobile ? 18 : 20, 
                  fontWeight: FontWeight.w800,
                  color: widget.isDark ? Colors.white : Colors.black87)
              ),
              SizedBox(height: widget.isMobile ? 8 : 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('IN STOCK', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1, color: widget.isDark ? Colors.white54 : Colors.black54)),
                      Text(
                        '${widget.inventory.stockQuantity}', 
                        style: TextStyle(
                          fontSize: widget.isMobile ? 24 : 32, 
                          fontWeight: FontWeight.w900,
                          color: isLowStock ? Colors.redAccent : (widget.isDark ? Colors.white : Colors.black87),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text('SALES: ${widget.inventory.salesCount}', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1, color: widget.isDark ? Colors.white54 : Colors.black54)),
                    ],
                  ),
                  Row(
                    children: [
                      if (widget.onRestockTap != null)
                        OutlinedButton.icon(
                          onPressed: widget.onRestockTap,
                          icon: const Icon(Icons.add, size: 14, color: Color(0xFF34D399)),
                          label: const Text('Restock', style: TextStyle(color: Color(0xFF34D399), fontSize: 12, fontWeight: FontWeight.bold)),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: Color(0xFF34D399)),
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            visualDensity: VisualDensity.compact,
                          ),
                        ),
                      if (widget.showRecallButton) ...[
                        if (widget.onRestockTap != null) const SizedBox(width: 8),
                        IconButton(
                          icon: const Icon(Icons.call_received_rounded),
                          color: Colors.purpleAccent,
                          tooltip: 'Recall Stock',
                          iconSize: widget.isMobile ? 20 : 24,
                          padding: const EdgeInsets.all(4),
                          constraints: const BoxConstraints(),
                          style: IconButton.styleFrom(backgroundColor: Colors.purpleAccent.withValues(alpha: 0.1)),
                          onPressed: () {
                            showDialog(
                              context: context,
                              builder: (context) => StockRecallModal(product: widget.product, inventory: widget.inventory),
                            );
                          },
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
