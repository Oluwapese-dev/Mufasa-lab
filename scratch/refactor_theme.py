import os
import re

lib_dir = os.path.join(r"C:\Users\Oluwapese\Downloads\WEB APP CODE\Mufasa-lab\apps\mobile\flutter\lib")

# Regex to remove color arguments from TextStyle that use isDark ternary
regex_color_ternary = re.compile(
    r'(?:\bcolor:\s*isDark\s*\?\s*Colors\.white(?:[0-9]{2})?\s*:\s*Colors\.black(?:[0-9]{2})?\s*,?\s*)'
)

# Same for the reverse
regex_color_ternary_rev = re.compile(
    r'(?:\bcolor:\s*isDark\s*\?\s*Colors\.black(?:[0-9]{2})?\s*:\s*Colors\.white(?:[0-9]{2})?\s*,?\s*)'
)

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # 1. Strip color argument completely where possible (TextStyle, Icon)
    content = regex_color_ternary.sub('', content)
    content = regex_color_ternary_rev.sub('', content)

    # 2. For some widgets, color might be the last arg without a comma
    content = re.sub(
        r'\bcolor:\s*isDark\s*\?\s*Colors\.white(?:[0-9]{2})?\s*:\s*Colors\.black(?:[0-9]{2})?\s*',
        '',
        content
    )

    # 3. Clean up empty TextStyles: style: TextStyle() -> style: const TextStyle() or just remove it if empty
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
