import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../providers/inventory_provider.dart';
import '../providers/theme_provider.dart';
import 'glass_container.dart';

class StockAdjustmentModal extends ConsumerStatefulWidget {
  final Product product;
  final String transactionType; // 'IN' or 'OUT'

  const StockAdjustmentModal({
    super.key,
    required this.product,
    required this.transactionType,
  });

  @override
  ConsumerState<StockAdjustmentModal> createState() =>
      _StockAdjustmentModalState();
}

class _StockAdjustmentModalState extends ConsumerState<StockAdjustmentModal> {
  final _formKey = GlobalKey<FormState>();
  final _quantityController = TextEditingController();
  final _notesController = TextEditingController();
  bool _isLoading = false;

  @override
  void dispose() {
    _quantityController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);
    try {
      final qty = int.parse(_quantityController.text.trim());
      final notes =
          _notesController.text.trim().isNotEmpty
              ? _notesController.text.trim()
              : null;

      await ref
          .read(warehouseActionsProvider.notifier)
          .adjustStock(widget.product.id, widget.transactionType, qty, notes);

      if (!mounted) return;
      Navigator.pop(context, true);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error recording transaction: $e')),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeProvider);
    final isDark = themeMode == ThemeMode.dark;
    final textColor = isDark ? Colors.white : Colors.black;
    final isRestock = widget.transactionType == 'IN';

    return GlassContainer(
      padding: const EdgeInsets.all(24.0),
      borderRadius: BorderRadius.circular(20),
      child: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              isRestock
                  ? 'Restock: ${widget.product.name}'
                  : 'Deduct Stock: ${widget.product.name}',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: textColor,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Current Stock: ${widget.product.stockQuantity}',
              style: TextStyle(color: textColor.withValues(alpha: 0.7)),
            ),
            const SizedBox(height: 24),
            TextFormField(
              controller: _quantityController,
              keyboardType: TextInputType.number,
              style: TextStyle(color: textColor),
              decoration: InputDecoration(
                labelText: 'Quantity to ${isRestock ? 'Add' : 'Remove'}',
                labelStyle: TextStyle(color: textColor.withValues(alpha: 0.6)),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: BorderSide(
                    color: textColor.withValues(alpha: 0.2),
                  ),
                ),
              ),
              validator: (val) {
                if (val == null || val.trim().isEmpty) return 'Required';
                if (int.tryParse(val) == null || int.parse(val) <= 0)
                  return 'Must be > 0';
                if (!isRestock &&
                    int.parse(val) > widget.product.stockQuantity) {
                  return 'Cannot deduct more than current stock';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _notesController,
              style: TextStyle(color: textColor),
              decoration: InputDecoration(
                labelText: 'Notes (Optional)',
                labelStyle: TextStyle(color: textColor.withValues(alpha: 0.6)),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: BorderSide(
                    color: textColor.withValues(alpha: 0.2),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                TextButton(
                  onPressed: _isLoading ? null : () => Navigator.pop(context),
                  child: Text(
                    'Cancel',
                    style: TextStyle(color: textColor.withValues(alpha: 0.6)),
                  ),
                ),
                const SizedBox(width: 16),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor:
                        isRestock ? const Color(0xFF10B981) : Colors.redAccent,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  onPressed: _isLoading ? null : _submit,
                  child:
                      _isLoading
                          ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              color: Colors.white,
                              strokeWidth: 2,
                            ),
                          )
                          : Text('Confirm'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

void showStockAdjustmentModal(
  BuildContext context,
  Product product,
  String type,
) {
  showDialog(
    context: context,
    builder:
        (context) => Dialog(
          backgroundColor: Colors.transparent,
          elevation: 0,
          insetPadding: const EdgeInsets.symmetric(
            horizontal: 16,
            vertical: 24,
          ),
          child: StockAdjustmentModal(product: product, transactionType: type),
        ),
  );
}
