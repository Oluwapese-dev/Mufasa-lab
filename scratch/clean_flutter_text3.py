import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    # We want to remove `color: Colors.white` ONLY inside TextStyle.
    # A safe way is to find `TextStyle(...)` and replace `color: Colors.white` inside it.
    
    def replace_in_textstyle(match):
        inner = match.group(1)
        # Remove color: Colors.white, Colors.white70, etc.
        # We also need to handle .withOpacity(x) if it exists, but simple Colors.whiteXX is enough
        inner = re.sub(r'color:\s*Colors\.white(?:10|12|24|30|38|45|54|60|70|87)?,\s*', '', inner)
        inner = re.sub(r'color:\s*Colors\.white(?:10|12|24|30|38|45|54|60|70|87)?\b', '', inner)
        
        # fix dangling commas
        inner = re.sub(r',\s*$', '', inner)
        
        return f'TextStyle({inner})'
        
    content = re.sub(r'TextStyle\(([^)]*)\)', replace_in_textstyle, content)
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk(os.path.join('apps', 'mobile', 'flutter', 'lib')):
    for file in files:
        if file.endswith('.dart') and 'app_theme.dart' not in file:
            process_file(os.path.join(root, file))
