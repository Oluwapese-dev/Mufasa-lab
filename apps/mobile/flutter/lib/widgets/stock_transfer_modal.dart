import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import '../models/inventory_item.dart';
import '../models/stock_transaction.dart';
import '../models/partner.dart';
import '../providers/inventory_provider.dart';

Future<void> showStockTransferModal(BuildContext context, InventoryItem sourceItem, List<Partner> partners, List<InventoryItem> allItems) async {
  await showDialog(
    context: context,
    builder: (ctx) => _StockTransferModal(sourceItem: sourceItem, partners: partners, allItems: allItems),
  );
}

class _StockTransferModal extends ConsumerStatefulWidget {
  final InventoryItem sourceItem;
  final List<Partner> partners;
  final List<InventoryItem> allItems;

  const _StockTransferModal({
    required this.sourceItem,
    required this.partners,
    required this.allItems,
  });

  @override
  ConsumerState<_StockTransferModal> createState() => _StockTransferModalState();
}

class _StockTransferModalState extends ConsumerState<_StockTransferModal> {
  final _quantityController = TextEditingController();
  final _notesController = TextEditingController();
  bool _isLoading = false;
  String? _selectedPartnerId;

  @override
  void dispose() {
    _quantityController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final qtyStr = _quantityController.text;
    final qty = int.tryParse(qtyStr);
    
    if (qty == null || qty <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please enter a valid quantity greater than 0.')));
      return;
    }
    if (qty > widget.sourceItem.currentStock) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Cannot transfer more than current stock!')));
      return;
    }
    if (_selectedPartnerId == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please select a partner.')));
      return;
    }

    setState(() => _isLoading = true);

    try {
      // Find the destination item for this partner
      final destinationItem = widget.allItems.where((i) => i.partnerId == _selectedPartnerId && i.sku == widget.sourceItem.sku).firstOrNull;
      
      if (destinationItem == null) {
        // We need to create an inventory item for the partner first
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Partner does not have this item initialized in their inventory. Please create it first.')));
        setState(() => _isLoading = false);
        return;
      }

      final transaction = StockTransaction(
        id: const Uuid().v4(),
        itemId: widget.sourceItem.id, // Source (Internal Warehouse)
        transferToItemId: destinationItem.id, // Destination (Partner)
        transactionType: 'TRANSFER',
        quantity: qty,
        notes: _notesController.text.isNotEmpty ? _notesController.text : 'Transfer to partner',
      );

      await ref.read(inventoryProvider.notifier).recordStockTransaction(transaction);
      
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Stock Transferred Successfully!')));
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: const EdgeInsets.all(20),
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Theme.of(context).scaffoldBackgroundColor,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: Colors.white.withValues(alpha: 0.2)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Transfer Stock',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                )
              ],
            ),
            const SizedBox(height: 8),
            Text('Item: ${widget.sourceItem.name} (${widget.sourceItem.sku})'),
            Text('Available Stock: ${widget.sourceItem.currentStock}', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.blueAccent)),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              decoration: InputDecoration(
                labelText: 'Select Partner',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
              ),
              value: _selectedPartnerId,
              items: widget.partners.map((p) => DropdownMenuItem(
                value: p.id,
                child: Text(p.name),
              )).toList(),
              onChanged: (val) {
                setState(() {
                  _selectedPartnerId = val;
                });
              },
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _quantityController,
              keyboardType: TextInputType.number,
              decoration: InputDecoration(
                labelText: 'Quantity to Transfer',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _notesController,
              decoration: InputDecoration(
                labelText: 'Notes (Optional)',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF3B82F6),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                onPressed: _isLoading ? null : _submit,
                child: _isLoading 
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text('Confirm Transfer', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}