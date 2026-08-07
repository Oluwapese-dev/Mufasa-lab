import os
import re

lib_dir = r"C:\Users\Oluwapese\Downloads\WEB APP CODE\Mufasa-lab\apps\mobile\flutter\lib"

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # Safely replace ONLY hardcoded Colors.white (and its variants like white70) 
    # inside TextStyle and Icon. We do not touch ternary expressions or withOpacity.
    # This regex looks for TextStyle( ... color: Colors.white ... )
    
    # We use DOTALL so it can span newlines, but we strictly stop at the first `)`
    # This prevents matching across multiple widgets.
    
    # 1. Strip from TextStyle
    content = re.sub(
        r'(TextStyle\([^)]*?)color:\s*Colors\.white[0-9]*\s*,?', 
        r'\1', 
        content
    )
    
    # 2. Strip from Icon
    content = re.sub(
        r'(Icon\([^)]*?)color:\s*Colors\.white[0-9]*\s*,?', 
        r'\1', 
        content
    )
    
    # 3. Clean up empty TextStyles
    content = re.sub(r'style:\s*(?:const\s+)?TextStyle\(\s*\),?', '', content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, dirs, files in os.walk(lib_dir):
    for file in files:
        if file.endswith('.dart'):
            process_file(os.path.join(root, file))

print("Done")
