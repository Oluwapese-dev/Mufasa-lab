import os
import re

lib_dir = r"C:\Users\Oluwapese\Downloads\WEB APP CODE\Mufasa-lab\apps\mobile\flutter\lib"

# A list of specific exact matches we want to strip if they appear as `color: <MATCH>`
# We can just read the file line by line or use a simple regex.
patterns_to_strip = [
    r'color:\s*isDark\s*\?[^:]+:[^,)]+(?:\([^)]*\))?[^,)]*,?',
    r'color:\s*widget\.isDark\s*\?[^:]+:[^,)]+(?:\([^)]*\))?[^,)]*,?',
    r'color:\s*themeMode\s*==\s*ThemeMode\.dark\s*\?[^:]+:[^,)]+(?:\([^)]*\))?[^,)]*,?',
    r'color:\s*Colors\.white[0-9]*,?',
    r'color:\s*Colors\.black[0-9]*,?'
]

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # We only want to strip these if they are inside TextStyle or Icon or Text
    # But honestly, stripping them globally might be fine except for Containers/BoxDecorations.
    # To be safe, we will ONLY strip them if they are preceded by `TextStyle(` or `Icon(` or `Text(` 
    # anywhere earlier on the same line, OR if we just do a global replace but carefully.
    
    # Actually, the user wants all text and icons to be globally sanitized.
    # The safest way is to use regex to find `TextStyle( ... )` and `Icon( ... )` and clean inside them.
    
    for pattern in patterns_to_strip:
        # We will use a regex that matches the pattern, but we only want to replace it.
        # Let's just do a blanket removal for now, BUT exclude BorderSide, Divider, Container, etc?
        # A safer approach:
        content = re.sub(r'(TextStyle\([^)]*?)' + pattern, r'\1', content)
        content = re.sub(r'(Icon\([^)]*?)' + pattern, r'\1', content)
        content = re.sub(r'(Text\([^)]*?)' + pattern, r'\1', content)

    # Clean up trailing commas or empty TextStyles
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
