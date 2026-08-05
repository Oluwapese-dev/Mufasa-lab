const fs = require('fs');
const file = 'lib/screens/call_center_screen.dart';
let content = fs.readFileSync(file, 'utf8');

// 1. GridView Replacement
content = content.replace(
`                    return ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: pending.length,
                      itemBuilder: (context, index) => _buildCallCenterCard(context, pending[index], isDark),
                    );`,
`                    return LayoutBuilder(
                      builder: (context, constraints) {
                        if (constraints.maxWidth > 800) {
                          return GridView.builder(
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              crossAxisSpacing: 16,
                              mainAxisSpacing: 0,
                              mainAxisExtent: 530,
                            ),
                            itemCount: pending.length,
                            itemBuilder: (context, index) => _buildCallCenterCard(context, pending[index], isDark),
                          );
                        }
                        return ListView.builder(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          itemCount: pending.length,
                          itemBuilder: (context, index) => _buildCallCenterCard(context, pending[index], isDark),
                        );
                      },
                    );`
);

// 2. _buildCallCenterCard colors
content = content.replace(
`              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                border: Border(bottom: BorderSide(color: Colors.white.withOpacity(0.08))),
              ),`,
`              decoration: BoxDecoration(
                color: isDark ? Colors.white.withOpacity(0.05) : Colors.black.withOpacity(0.05),
                border: Border(bottom: BorderSide(color: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08))),
              ),`
);

content = content.replace(
`Text(name, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white)),`,
`Text(name, style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: isDark ? Colors.white : Colors.black)),`
);

content = content.replace(
`Text('Order #\${order.id.substring(0, 8)}', style: TextStyle(fontSize: 11, fontFamily: 'monospace', color: Colors.white.withOpacity(0.45))),`,
`Text('Order #\${order.id.substring(0, 8)}', style: TextStyle(fontSize: 11, fontFamily: 'monospace', color: isDark ? Colors.white.withOpacity(0.45) : Colors.black.withOpacity(0.45))),`
);

content = content.replace(
`Text(formattedPhone, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: Colors.white)),`,
`Text(formattedPhone, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: isDark ? Colors.white : Colors.black)),`
);

content = content.replace(
`Text('(WhatsApp)', style: TextStyle(fontSize: 11, color: Colors.white.withOpacity(0.4))),`,
`Text('(WhatsApp)', style: TextStyle(fontSize: 11, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4))),`
);

content = content.replace(
`                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.white.withOpacity(0.06)),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.location_on_outlined, size: 16, color: Colors.white.withOpacity(0.4)),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('Delivery Address:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                              const SizedBox(height: 2),
                              Text(order.shippingAddress ?? 'Address not specified', style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6), height: 1.4)),`,
`                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.location_on_outlined, size: 16, color: isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Delivery Address:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ? Colors.white : Colors.black)),
                              const SizedBox(height: 2),
                              Text(order.shippingAddress ?? 'Address not specified', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6), height: 1.4)),`
);

content = content.replace(
`                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.white.withOpacity(0.06)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.inventory_2_outlined, size: 14, color: Color(0xFF3B82F6)),
                              const SizedBox(width: 6),
                              const Text('Product Details:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                            ],
                          ),
                          const SizedBox(height: 6),
                          ...items.map((item) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('\${item.quantity}x \${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.6))),
                                Text('₦\${NumberFormat('#,###').format(item.price ?? 0)}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),`,
`                      decoration: BoxDecoration(
                        color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.inventory_2_outlined, size: 14, color: Color(0xFF3B82F6)),
                              const SizedBox(width: 6),
                              Text('Product Details:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isDark ? Colors.white : Colors.black)),
                            ],
                          ),
                          const SizedBox(height: 6),
                          ...items.map((item) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('\${item.quantity}x \${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6))),
                                Text('₦\${NumberFormat('#,###').format(item.price ?? 0)}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: isDark ? Colors.white : Colors.black)),`
);

content = content.replace(
`                        Text('Total COD Amount:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: Colors.white.withOpacity(0.7))),`,
`                        Text('Total COD Amount:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: isDark ? Colors.white.withOpacity(0.7) : Colors.black.withOpacity(0.7))),`
);

content = content.replace(
`                        style: const TextStyle(color: Colors.white),`,
`                        style: TextStyle(color: isDark ? Colors.white : Colors.black),`
);
content = content.replace(
`                          fillColor: Colors.white.withOpacity(0.06),`,
`                          fillColor: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06),`
);
content = content.replace(
`                            const Text('All Clear!', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white)),`,
`                            Text('All Clear!', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: isDark ? Colors.white : Colors.black)),`
);
content = content.replace(
`                  loading: () => const Center(child: CircularProgressIndicator(color: Colors.white)),`,
`                  loading: () => Center(child: CircularProgressIndicator(color: isDark ? Colors.white : Colors.black)),`
);


// 3. Modals

content = content.replace(
`  void _showCancelDialog(Order order) {
    final reasonController = TextEditingController();`,
`  void _showCancelDialog(Order order) {
    final isDark = ref.read(themeProvider) == ThemeMode.dark;
    final reasonController = TextEditingController();`
);
content = content.replace(
`            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),`,
`            color: isDark ? const Color(0xFF1A1A2E).withOpacity(0.95) : Colors.white.withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.1)),`
);
content = content.replace(
`const Text('Reason for Cancellation', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: Colors.white70)),`,
`Text('Reason for Cancellation', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: isDark ? Colors.white70 : Colors.black87)),`
);
content = content.replace(
`                  hintStyle: TextStyle(color: Colors.white.withOpacity(0.3)),
                  filled: true,
                  fillColor: Colors.white.withOpacity(0.08),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),`,
`                  hintStyle: TextStyle(color: isDark ? Colors.white.withOpacity(0.3) : Colors.black.withOpacity(0.3)),
                  filled: true,
                  fillColor: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),`
);
content = content.replace(
`                        decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))),
                        child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600))),`,
`                        decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: isDark ? Colors.white.withOpacity(0.2) : Colors.black.withOpacity(0.2))),
                        child: Center(child: Text('Close', style: TextStyle(color: isDark ? Colors.white70 : Colors.black87, fontWeight: FontWeight.w600))),`
);
content = content.replace(
`                style: const TextStyle(color: Colors.white),`,
`                style: TextStyle(color: isDark ? Colors.white : Colors.black),`
);


content = content.replace(
`  void _showScheduleDialog(Order order) {
    DateTime? selectedDate;`,
`  void _showScheduleDialog(Order order) {
    final isDark = ref.read(themeProvider) == ThemeMode.dark;
    DateTime? selectedDate;`
);
content = content.replace(
`            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),`,
`            color: isDark ? const Color(0xFF1A1A2E).withOpacity(0.95) : Colors.white.withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.1)),`
);
content = content.replace(
`                      color: Colors.white.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.white.withOpacity(0.12)),
                    ),
                    child: Text(
                      selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select date & time',
                      style: TextStyle(color: selectedDate != null ? Colors.white : Colors.white.withOpacity(0.4), fontSize: 14),
                    ),`,
`                      color: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.12) : Colors.black.withOpacity(0.12)),
                    ),
                    child: Text(
                      selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select date & time',
                      style: TextStyle(color: selectedDate != null ? (isDark ? Colors.white : Colors.black) : (isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)), fontSize: 14),
                    ),`
);
content = content.replace(
`const Text('Comments (Optional)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: Colors.white70)),`,
`Text('Comments (Optional)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: isDark ? Colors.white70 : Colors.black87)),`
);
content = content.replace(
`                  hintStyle: TextStyle(color: Colors.white.withOpacity(0.3)),
                  filled: true,
                  fillColor: Colors.white.withOpacity(0.08),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),`,
`                  hintStyle: TextStyle(color: isDark ? Colors.white.withOpacity(0.3) : Colors.black.withOpacity(0.3)),
                  filled: true,
                  fillColor: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),`
);
content = content.replace(
`                          decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withOpacity(0.2))),
                          child: const Center(child: Text('Close', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w600))),`,
`                          decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: isDark ? Colors.white.withOpacity(0.2) : Colors.black.withOpacity(0.2))),
                          child: Center(child: Text('Close', style: TextStyle(color: isDark ? Colors.white70 : Colors.black87, fontWeight: FontWeight.w600))),`
);
content = content.replace(
`                  style: const TextStyle(color: Colors.white),`,
`                  style: TextStyle(color: isDark ? Colors.white : Colors.black),`
);


fs.writeFileSync(file, content, 'utf8');
console.log('Replacements completed successfully.');
