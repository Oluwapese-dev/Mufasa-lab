import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../models/partner_inventory.dart';
import '../widgets/glass_container.dart';
import '../providers/inventory_provider.dart';
import '../providers/partner_warehouse_provider.dart';
import '../providers/admin_stock_requests_provider.dart';

class GlassRestockDialog extends ConsumerStatefulWidget {
  final PartnerInventoryItem? item;
  final List<Product>? allProducts;
  final String? userPartnerId;
  final bool isAllAccess;

  const GlassRestockDialog({
    super.key,
    this.item,
    this.allProducts,
    this.userPartnerId,
    this.isAllAccess = false,
  });

  @override
  ConsumerState<GlassRestockDialog> createState() => _GlassRestockDialogState();
}

class _GlassRestockDialogState extends ConsumerState<GlassRestockDialog> {
  final qtyController = TextEditingController(text: '20');
  final notesController = TextEditingController();

  String? selectedProductId;
  String? dialogPartnerId;

  @override
  void initState() {
    super.initState();
    dialogPartnerId = widget.item?.partnerId ?? widget.userPartnerId;
    if (widget.item != null) {
      selectedProductId = widget.item!.productId;
    }
  }

  @override
  void dispose() {
    qtyController.dispose();
    notesController.dispose();
    super.dispose();
  }

  void _submit() async {
    final qty = int.tryParse(qtyController.text) ?? 0;
    final pId = widget.item?.productId ?? selectedProductId;
    final hubId = dialogPartnerId;

    if (qty <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid quantity greater than 0.')),
      );
      return;
    }

    if (pId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a product.')),
      );
      return;
    }
    
    if (hubId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a target hub.')),
      );
      return;
    }

    Navigator.pop(context);

    try {
      await ref.read(restockRequestProvider.notifier).requestRestock(
        productId: pId,
        quantity: qty,
        partnerId: hubId,
        notes: notesController.text.trim().isEmpty ? null : notesController.text.trim(),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Restock request for $qty units submitted successfully!'),
            backgroundColor: const Color(0xFF10B981),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.redAccent),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
      child: GlassContainer(
        padding: const EdgeInsets.all(24),
        borderRadius: BorderRadius.circular(24),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: const Color(0xFF10B981).withOpacity(0.15),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: const Icon(Icons.add_shopping_cart_rounded, color: Color(0xFF10B981), size: 20),
                      ),
                      const SizedBox(width: 12),
                      const Text(
                        'Request Restock',
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white54, size: 20),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              
              if (widget.item != null) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.06),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white12),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: const Color(0xFF34D399).withOpacity(0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(Icons.inventory_2_rounded, color: Color(0xFF34D399), size: 20),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              widget.item!.productName,
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.white),
                            ),
                            const SizedBox(height: 2),
                            Row(
                              children: [
                                if (widget.item!.productSku != null)
                                  Text(
                                    'SKU: ${widget.item!.productSku} • ',
                                    style: const TextStyle(fontSize: 11, color: Colors.white54),
                                  ),
                                Text(
                                  'Current Hub: ${widget.item!.stockQuantity} units',
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    color: widget.item!.stockQuantity > 0 ? const Color(0xFF34D399) : const Color(0xFFEF4444),
                                  ),
                                ),
                              ],
                            ),
                            if (widget.item!.partnerName != null)
                              Padding(
                                padding: const EdgeInsets.only(top: 2),
                                child: Text(
                                  'Hub: ${widget.item!.partnerName}',
                                  style: const TextStyle(fontSize: 11, color: Color(0xFF93C5FD)),
                                ),
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ] else ...[
                Consumer(
                  builder: (context, ref, child) {
                    final productsAsync = ref.watch(productsProvider);
                    return productsAsync.when(
                      data: (products) {
                        if (products.isEmpty) {
                          return const Text('No products found in catalog.', style: TextStyle(color: Colors.redAccent));
                        }
                        
                        final finalValue = products.any((p) => p.id == selectedProductId)
                            ? selectedProductId
                            : products.first.id;

                        if (selectedProductId == null || !products.any((p) => p.id == selectedProductId)) {
                          WidgetsBinding.instance.addPostFrameCallback((_) {
                            if (mounted) setState(() => selectedProductId = products.first.id);
                          });
                        }

                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Select Product', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.06),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: Colors.white12),
                              ),
                              child: DropdownButtonHideUnderline(
                                child: DropdownButton<String>(
                                  value: finalValue,
                                  isExpanded: true,
                                  dropdownColor: const Color(0xFF1E293B),
                                  style: const TextStyle(color: Colors.white),
                                  items: products.map((p) => DropdownMenuItem(
                                    value: p.id,
                                    child: Text(
                                      widget.isAllAccess ? '${p.name} (HQ: ${p.stockQuantity})' : p.name,
                                      style: const TextStyle(color: Colors.white, fontSize: 13),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  )).toList(),
                                  onChanged: (val) {
                                    if (val != null) setState(() => selectedProductId = val);
                                  },
                                ),
                              ),
                            ),
                          ],
                        );
                      },
                      loading: () => const Center(child: CircularProgressIndicator()),
                      error: (err, _) => Text('Error loading products: $err', style: const TextStyle(color: Colors.redAccent)),
                    );
                  },
                ),
              ],
              
              if (widget.isAllAccess) ...[
                const SizedBox(height: 14),
                Consumer(
                  builder: (context, ref, child) {
                    final partnersAsync = ref.watch(logisticsPartnersProvider);
                    return partnersAsync.when(
                      data: (partners) {
                        if (partners.isEmpty) return const SizedBox.shrink();

                        final finalPartnerValue = partners.any((p) => p.id == dialogPartnerId)
                            ? dialogPartnerId
                            : partners.first.id;

                        if (dialogPartnerId == null || !partners.any((p) => p.id == dialogPartnerId)) {
                           WidgetsBinding.instance.addPostFrameCallback((_) {
                            if (mounted) setState(() => dialogPartnerId = partners.first.id);
                          });
                        }

                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Target Partner Hub', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.06),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: Colors.white12),
                              ),
                              child: DropdownButtonHideUnderline(
                                child: DropdownButton<String>(
                                  value: finalPartnerValue,
                                  isExpanded: true,
                                  dropdownColor: const Color(0xFF1E293B),
                                  style: const TextStyle(color: Colors.white),
                                  items: partners.map((p) => DropdownMenuItem(
                                    value: p.id,
                                    child: Text(
                                      '${p.companyName} (${p.region})',
                                      style: const TextStyle(color: Colors.white, fontSize: 13),
                                    ),
                                  )).toList(),
                                  onChanged: (val) {
                                    if (val != null) setState(() => dialogPartnerId = val);
                                  },
                                ),
                              ),
                            ),
                          ],
                        );
                      },
                      loading: () => const SizedBox.shrink(),
                      error: (_, __) => const SizedBox.shrink(),
                    );
                  },
                ),
              ],
              
              const SizedBox(height: 16),
              const Text('Quantity Needed (Units)', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              TextField(
                controller: qtyController,
                keyboardType: TextInputType.number,
                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                decoration: InputDecoration(
                  hintText: 'e.g. 50',
                  hintStyle: const TextStyle(color: Colors.white30),
                  filled: true,
                  fillColor: Colors.white.withOpacity(0.06),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Colors.white12),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Colors.white12),
                  ),
                  focusedBorder: const OutlineInputBorder(
                    borderRadius: BorderRadius.all(Radius.circular(12)),
                    borderSide: BorderSide(color: Color(0xFF10B981)),
                  ),
                ),
              ),

              const SizedBox(height: 14),
              const Text('Notes / Reason (Optional)', style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              TextField(
                controller: notesController,
                maxLines: 2,
                style: const TextStyle(color: Colors.white, fontSize: 13),
                decoration: InputDecoration(
                  hintText: 'e.g. High weekend demand expected',
                  hintStyle: const TextStyle(color: Colors.white30, fontSize: 13),
                  filled: true,
                  fillColor: Colors.white.withOpacity(0.06),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Colors.white12),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Colors.white12),
                  ),
                  focusedBorder: const OutlineInputBorder(
                    borderRadius: BorderRadius.all(Radius.circular(12)),
                    borderSide: BorderSide(color: Color(0xFF10B981)),
                  ),
                ),
              ),

              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel', style: TextStyle(color: Colors.white60)),
                  ),
                  const SizedBox(width: 12),
                  ElevatedButton(
                    onPressed: _submit,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Submit Request', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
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
