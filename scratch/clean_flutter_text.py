import os
import glob
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    # Only process files that define isDark, so we know the variable is in scope
    if 'final isDark =' in content or 'bool isDark =' in content:
        # We only want to replace Colors.white when it's used as a color property.
        # But we need to make sure we don't accidentally break syntax by doing dumb replaces.
        # Let's replace `color: Colors.white` -> `color: isDark ? Colors.white : Colors.black87`
        content = re.sub(r'color:\s*Colors\.white\b(?!.*\?.*:)', r'color: isDark ? Colors.white : Colors.black87', content)
        
        # Also replace Colors.white70, Colors.white54, etc.
        content = re.sub(r'color:\s*Colors\.white(\d+)\b(?!.*\?.*:)', r'color: isDark ? Colors.white\1 : Colors.black54', content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk(os.path.join('apps', 'mobile', 'flutter', 'lib')):
    for file in files:
        if file.endswith('.dart'):
            process_file(os.path.join(root, file))
