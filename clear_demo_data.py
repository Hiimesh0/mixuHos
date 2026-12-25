import os
import re

dir_path = r'c:\Users\kanth\Desktop\Project_1\frontend\src\components'

def is_mock_array_start(line):
    return re.match(r'^\s*const\s+\w+\s*=\s*\[$', line) or re.match(r'^\s*const\s+\w+\s*=\s*\[\s*\{', line)

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith('.tsx'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            original = content
            
            # Clear arrays that look like demo data
            # Use a robust regex that matches `const variableName = [\n { ... } \n];`
            # and replaces with `const variableName: any[] = [];`
            # We match `const name = [` followed by any characters until `];` if it contains `{ id: `
            
            # Non-greedy match for arrays containing objects
            pattern = re.compile(r'(const\s+\w+\s*=\s*\[)(.*?)(\];)', re.DOTALL)
            
            def array_repl(m):
                prefix = m.group(1)
                inner = m.group(2)
                suffix = m.group(3)
                if '{ id:' in inner or '{id:' in inner or 'id: 1' in inner:
                    return prefix.replace('=', ': any[] =') + '\n' + suffix
                return m.group(0)
            
            content = pattern.sub(array_repl, content)

            # Clear useState demo strings
            # Match useState('SOME_TEXT') where SOME_TEXT has space or is specific
            # It's safer to just clear all useState('...') unless it's a short code or 'ALL'
            def state_repl(m):
                val = m.group(1)
                if val.isupper() and len(val) < 10:  # Things like 'ALL', 'INDOOR'
                    return m.group(0)
                if val in ['active', 'inactive', 'NEW', 'OLD', 'Male', 'Female', 'Other']:
                    return m.group(0)
                if val == '':
                    return m.group(0)
                # clear it
                return "useState('')"

            content = re.sub(r"useState\('([^']+)'\)", state_repl, content)
            content = re.sub(r'useState\("([^"]+)"\)', state_repl, content)

            if content != original:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Cleared demo data in {file}")
