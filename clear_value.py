import os
import re

dir_path = r'c:\Users\kanth\Desktop\Project_1\frontend\src\components'

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith('.tsx'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            original = content
            
            # Match value="Something" that is not empty or inside brackets
            def val_repl(m):
                return m.group(1) + 'value=\"\"'
            
            # This is risky for radio buttons / checkboxes which legitimately have value="Male" etc.
            # Only do it for type="text" or type="number" or type="tel" or type="email" or type="date" or type="time"
            content = re.sub(r'(<input[^>]*type=[\'\"](?:text|number|tel|email|date|time)[\'\"][^>]*?)value=[\'\"]([^\'\"]+)[\'\"]', val_repl, content, flags=re.IGNORECASE)

            if content != original:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f'Cleared hardcoded value= in {file}')
