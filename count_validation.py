import os
import re

dir_path = r'c:\Users\kanth\Desktop\Project_1\frontend\src\components'

stats = {'tel': 0, 'email': 0, 'required': 0}

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith('.tsx'):
            with open(os.path.join(root, file), 'r', encoding='utf-8') as f:
                content = f.read()
                stats['tel'] += len(re.findall(r'type=["\']tel["\']', content))
                stats['email'] += len(re.findall(r'type=["\']email["\']', content))
                stats['required'] += len(re.findall(r'styles\.required', content))

print(stats)
