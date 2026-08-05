import re
import os

files = [
    r'lib/screens/call_center_screen.dart',
    r'lib/screens/dashboard_screen.dart'
]

for file in files:
    if not os.path.exists(file):
        continue
    
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # We want to replace instances of `Colors.white` when it's used for Text color with `isDark ? Colors.white : Colors.black`
    # and `Colors.white.withOpacity` with `isDark ? Colors.white.withValues(alpha: ...) : Colors.black.withValues(alpha: ...)`
    # But wait, it's safer to just replace all `color: Colors.white,` inside TextStyles.
    
    # Simple regex to replace hardcoded whites in TextStyles
    content = re.sub(r'color:\s*Colors\.white\b(?!.)', r'color: isDark ? Colors.white : Colors.black', content)
    content = re.sub(r'color:\s*Colors\.white\.withOpacity\((.*?)\)', r'color: isDark ? Colors.white.withValues(alpha: \1) : Colors.black.withValues(alpha: \1)', content)
    content = re.sub(r'color:\s*Colors\.white\.withValues\(alpha:\s*(.*?)\)', r'color: isDark ? Colors.white.withValues(alpha: \1) : Colors.black.withValues(alpha: \1)', content)
    
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Fixed colors in {file}")