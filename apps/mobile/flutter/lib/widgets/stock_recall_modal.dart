import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../models/partner_inventory.dart';
import '../providers/inventory_provider.dart';

class StockRecallModal extends ConsumerStatefulWidget {
  final Product product;
  final PartnerInventory inventory;

  const StockRecallModal({
    super.key,
    required this.product,
    required this.inventory,
  });

  @override
  ConsumerState<StockRecallModal> createState() => _StockRecallModalState();
}

class _StockRecallModalState extends ConsumerState<StockRecallModal> {
  final _quantityController = TextEditingController();
  bool _isLoading = false;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text('Recall ${widget.product.name}'),
      content: SizedBox(
        width: 400,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Recall stock from this Partner back to the Internal Hub.',
            ),
            const SizedBox(height: 16),
            Text(
              'Available to Recall: ${widget.inventory.stockQuantity}',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _quantityController,
              decoration: const InputDecoration(
                labelText: 'Quantity to Recall',
                border: OutlineInputBorder(),
              ),
              keyboardType: TextInputType.number,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed:
              _isLoading
                  ? null
                  : () async {
                    final qty = int.tryParse(_quantityController.text) ?? 0;
                    if (qty <= 0 || qty > widget.inventory.stockQuantity) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Invalid quantity')),
                      );
                      return;
                    }

                    setState(() => _isLoading = true);
                    try {
                      await ref
                          .read(warehouseActionsProvider.notifier)
                          .recallStock(
                            widget.product.id,
                            widget.inventory.logisticsPartnerId,
                            qty,
                          );
                      if (context.mounted) Navigator.pop(context);
                    } catch (e) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(
                          context,
                        ).showSnackBar(SnackBar(content: Text(e.toString())));
                      }
                    } finally {
                      if (context.mounted) setState(() => _isLoading = false);
                    }
                  },
          child:
              _isLoading
                  ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                  : const Text('Recall Stock'),
        ),
      ],
    );
  }
}
