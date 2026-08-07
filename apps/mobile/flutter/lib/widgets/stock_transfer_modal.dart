import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../providers/inventory_provider.dart';

class StockTransferModal extends ConsumerStatefulWidget {
  final Product product;

  const StockTransferModal({super.key, required this.product});

  @override
  ConsumerState<StockTransferModal> createState() => _StockTransferModalState();
}

class _StockTransferModalState extends ConsumerState<StockTransferModal> {
  final _quantityController = TextEditingController();
  String? _selectedPartnerId;
  bool _isLoading = false;

  @override
  Widget build(BuildContext context) {
    final partnersAsync = ref.watch(logisticsPartnersProvider);

    return AlertDialog(
      title: Text('Transfer ${widget.product.name}'),
      content: SizedBox(
        width: 400,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Move stock from Internal Hub to a Logistic Partner.'),
            const SizedBox(height: 16),
            Text(
              'Available in Hub: ${widget.product.stockQuantity}',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            partnersAsync.when(
              data:
                  (partners) => DropdownButtonFormField<String>(
                    decoration: const InputDecoration(
                      labelText: 'Select Partner',
                      border: OutlineInputBorder(),
                    ),
                    value: _selectedPartnerId,
                    items:
                        partners
                            .map(
                              (p) => DropdownMenuItem(
                                value: p.id,
                                child: Text(p.companyName),
                              ),
                            )
                            .toList(),
                    onChanged:
                        (val) => setState(() => _selectedPartnerId = val),
                  ),
              loading: () => const CircularProgressIndicator(),
              error: (e, st) => Text('Error loading partners: $e'),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _quantityController,
              decoration: const InputDecoration(
                labelText: 'Quantity to Transfer',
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
                    if (_selectedPartnerId == null) return;
                    final qty = int.tryParse(_quantityController.text) ?? 0;
                    if (qty <= 0 || qty > widget.product.stockQuantity) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Invalid quantity')),
                      );
                      return;
                    }

                    setState(() => _isLoading = true);
                    try {
                      await ref
                          .read(warehouseActionsProvider.notifier)
                          .transferStock(
                            widget.product.id,
                            _selectedPartnerId!,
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
                  : const Text('Transfer Stock'),
        ),
      ],
    );
  }
}
