import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    # Remove `color: Colors.white,` and `color: Colors.white` inside TextStyle definitions
    # It also handles Colors.white70, Colors.white60, etc.
    # Be careful to not remove the trailing brace if it's the only argument.
    # Example: TextStyle(color: Colors.white) -> TextStyle()
    
    content = re.sub(r'color:\s*Colors\.white(?:10|12|24|30|38|45|54|60|70|87)?,\s*', '', content)
    content = re.sub(r'color:\s*Colors\.white(?:10|12|24|30|38|45|54|60|70|87)?\b', '', content)
    
    # Also fix any dangling commas if we had TextStyle(..., color: Colors.white)
    content = re.sub(r',\s*\)', ')', content)
    # Fix empty TextStyles: TextStyle()
    content = re.sub(r'TextStyle\(\s*\)', 'TextStyle()', content)
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk(os.path.join('apps', 'mobile', 'flutter', 'lib')):
    for file in files:
        if file.endswith('.dart') and 'app_theme.dart' not in file:
            process_file(os.path.join(root, file))
