import os
import re

lib_dir = os.path.join(r"C:\Users\Oluwapese\Downloads\WEB APP CODE\Mufasa-lab\apps\mobile\flutter\lib")

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    original = content

    # Match TextStyle(..., color: isDark ? ... : ..., ...)
    # The color argument can contain parenthesis like .withOpacity(0.5)
    # We'll use a regex that matches `color:` until it hits a comma or the closing brace of TextStyle,
    # but since color might have parenthesis, it's safer to just match everything up to a comma that is not inside parenthesis.
    # Actually, a simpler way: just match `color:\s*.*?[Dd]ark.*?\?.*?:.*?([,]|(?=\)))` non-greedily.
    
    # 1. Match TextStyle color argument with ternary
    content = re.sub(
        r'(\bTextStyle\s*\([^)]*?)\bcolor:\s*.*?[Dd]ark.*?\?.*?:[^,)]*(?:\([^)]*\))?[^,)]*(?:,\s*|\s*(?=\)))',
        r'\1',
        content,
        flags=re.DOTALL
    )
    
    # Let's do a more robust string replacement for the common patterns manually to be safe, 
    # or just use a simpler regex on a per-line basis if they are single line.
    
    # A lot of them are single line:
    content = re.sub(
        r'color:\s*[^:]*?[Dd]ark[^:]*?\?[^:]*?:.*?(?:,\s*|\s*(?=\)))',
        '',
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
