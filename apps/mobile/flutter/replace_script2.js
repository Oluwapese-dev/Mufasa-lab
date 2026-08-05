const fs = require('fs');
const file = 'lib/screens/call_center_screen.dart';
let content = fs.readFileSync(file, 'utf8');


// Modal 1 colors
content = content.replace(
`          decoration: BoxDecoration(
            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),`,
`          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF1A1A2E).withOpacity(0.95) : Colors.white.withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.1)),
          ),`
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


// Modal 2 colors (since they might be identical, global replace is better if needed, but we'll do it again to be safe)
content = content.replace(
`          decoration: BoxDecoration(
            color: const Color(0xFF1A1A2E).withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),`,
`          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF1A1A2E).withOpacity(0.95) : Colors.white.withOpacity(0.95),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            border: Border.all(color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.1)),
          ),`
);

content = content.replace(
`                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.white.withOpacity(0.12)),
                    ),
                    child: Text(
                      selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select date & time',
                      style: TextStyle(color: selectedDate != null ? Colors.white : Colors.white.withOpacity(0.4), fontSize: 14),
                    ),`,
`                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withOpacity(0.08) : Colors.black.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: isDark ? Colors.white.withOpacity(0.12) : Colors.black.withOpacity(0.12)),
                    ),
                    child: Text(
                      selectedDate != null ? DateFormat('MMM dd, yyyy – hh:mm a').format(selectedDate!) : 'Tap to select date & time',
                      style: TextStyle(color: selectedDate != null ? (isDark ? Colors.white : Colors.black) : (isDark ? Colors.white.withOpacity(0.4) : Colors.black.withOpacity(0.4)), fontSize: 14),
                    ),`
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


fs.writeFileSync(file, content, 'utf8');
console.log('Replacements completed successfully.');
