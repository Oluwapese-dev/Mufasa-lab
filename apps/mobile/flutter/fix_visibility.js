const fs = require('fs');

// 1. Fix GlassContainer visibility
let glassFile = 'lib/widgets/glass_container.dart';
let glassContent = fs.readFileSync(glassFile, 'utf8');

glassContent = glassContent.replace(
`          color: isDark ? Colors.white.withOpacity(0.15) : Colors.black.withOpacity(0.1),`,
`          color: isDark ? Colors.white.withOpacity(0.15) : Colors.black.withOpacity(0.15),`
);

glassContent = glassContent.replace(
`            isDark ? Colors.white.withOpacity(0.1) : Colors.white.withOpacity(0.7),
            isDark ? Colors.white.withOpacity(0.05) : Colors.white.withOpacity(0.4),`,
`            isDark ? Colors.white.withOpacity(0.1) : Colors.white.withOpacity(0.9),
            isDark ? Colors.white.withOpacity(0.05) : Colors.white.withOpacity(0.6),`
);

glassContent = glassContent.replace(
`            color: Colors.black.withOpacity(isDark ? 0.2 : 0.05),`,
`            color: Colors.black.withOpacity(isDark ? 0.2 : 0.08),`
);

fs.writeFileSync(glassFile, glassContent, 'utf8');


// 2. Fix inner container visibility in call_center_screen.dart
let callCenterFile = 'lib/screens/call_center_screen.dart';
let ccContent = fs.readFileSync(callCenterFile, 'utf8');

// Delivery Address container
ccContent = ccContent.replace(
`                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),`,
`                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.12)),`
);
ccContent = ccContent.replace(
`                              Text(order.shippingAddress ?? 'Address not specified', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6), height: 1.4)),`,
`                              Text(order.shippingAddress ?? 'Address not specified', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black87, height: 1.4)),`
);


// Product Details container
ccContent = ccContent.replace(
`                      decoration: BoxDecoration(
                        color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                      ),`,
`                      decoration: BoxDecoration(
                        color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.08),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.12)),
                      ),`
);
ccContent = ccContent.replace(
`                                Text('\${item.quantity}x \${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black.withOpacity(0.6))),`,
`                                Text('\${item.quantity}x \${item.productName ?? 'Product'}', style: TextStyle(fontSize: 12, color: isDark ? Colors.white.withOpacity(0.6) : Colors.black87)),`
);

// Assigned Rep container
ccContent = ccContent.replace(
`                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.06)),
                    ),`,
`                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withOpacity(0.04) : Colors.black.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.06) : Colors.black.withOpacity(0.12)),
                    ),`
);

fs.writeFileSync(callCenterFile, ccContent, 'utf8');
console.log('Visibility updates applied!');
