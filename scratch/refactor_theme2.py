import os
import re

lib_dir = os.path.join(r"C:\Users\Oluwapese\Downloads\WEB APP CODE\Mufasa-lab\apps\mobile\flutter\lib")

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    original = content

    # 1. Match TextStyle(..., color: isDark ? ... : ..., ...)
    # We will just remove the color argument.
    content = re.sub(
        r'(\bTextStyle\s*\([^)]*?)\bcolor:\s*[^,)]*Dark[^,)]*\?[^,)]*:[^,)]*(?:,\s*|\s*(?=\)))',
        r'\1',
        content
    )
    # Run it a few times in case there are multiple color args (shouldn't happen, but just in case)
    
    # 2. Match Icon(..., color: isDark ? ... : ..., ...)
    content = re.sub(
        r'(\bIcon\s*\([^)]*?)\bcolor:\s*[^,)]*Dark[^,)]*\?[^,)]*:[^,)]*(?:,\s*|\s*(?=\)))',
        r'\1',
        content
    )
    
    # Clean up empty TextStyles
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
