import os
import re

dir_path = r'c:\Users\kanth\Desktop\Project_1\frontend\src\components'

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        original_content = f.read()

    content = original_content

    # Remove hardcoded defaultValue='...' or defaultValue="..."
    content = re.sub(r'\bdefaultValue=\'[^\']*\'', '', content)
    content = re.sub(r'\bdefaultValue=\"[^\"]*\"', '', content)
    
    # Remove string literals inside brackets: defaultValue={'...'} or defaultValue={"...."}
    content = re.sub(r'\bdefaultValue=\{\'[^\']*\'\}', '', content)
    content = re.sub(r'\bdefaultValue=\{\"[^\"]*\"\}', '', content)
    content = re.sub(r'\bdefaultValue=\{\`[^\`]*\`\}', '', content)

    # Remove placeholders
    content = re.sub(r'\bplaceholder=\'[^\']*\'', '', content)
    content = re.sub(r'\bplaceholder=\"[^\"]*\"', '', content)

    # Clean up double spaces or spaces before closing tag
    content = re.sub(r' +/', ' /', content)
    content = re.sub(r' +>', '>', content)
    content = re.sub(r' +', ' ', content)

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Cleaned placeholders/defaults in {os.path.basename(filepath)}')

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith('.tsx'):
            process_file(os.path.join(root, file))
