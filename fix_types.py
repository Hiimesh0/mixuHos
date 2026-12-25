import os
import re

dir_path = r'c:\Users\kanth\Desktop\Project_1\frontend\src\components'

stats = {
    'files_inspected': 0,
    'fields_inspected': 0,
    'fields_corrected': 0,
}

report_entries = []

# Mapping from field name pattern to (type, extra_attrs)
type_rules = [
    (r'\b(Age)\b', 'number', 'min="0" max="150"'),
    (r'\b(Phone|Mobile|Emergency Contact)\b', 'tel', ''),
    (r'\b(Email)\b', 'email', ''),
    (r'\b(Charges|Amount|Paid|Balance|Discount|Tax|Rate|Quantity|Price)\b', 'number', 'min="0" step="0.01"'),
    (r'\b(Date|DOB|DOA|DOD)\b', 'date', ''),
    (r'\b(Time|TOA|TOD)\b', 'time', ''),
    (r'\b(Percentage|\%)\b', 'number', 'min="0" max="100"'),
]

# Exclusions for ID numbers which should stay text
id_exclusions = [r'Number', r'No', r'No\.', r'ID', r'UHID', r'MRN']

def should_be_text(label):
    for exc in id_exclusions:
        if re.search(exc, label, re.IGNORECASE):
            return True
    return False

def guess_type(label):
    if should_be_text(label):
        return None, None
    for pattern, new_type, attrs in type_rules:
        if re.search(pattern, label, re.IGNORECASE):
            return new_type, attrs
    return None, None

def process_file(filepath):
    stats['files_inspected'] += 1
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find blocks of label and input
    # e.g., <label ...>Label Name</label> ... <input type="text" ... />
    
    # We will search for inputs and try to find the preceding label text.
    # Actually, simpler: find <label>...</label> then the very next <input>
    
    pattern = re.compile(r'(<label[^>]*>)(.*?)(</label>\s*(?:<div[^>]*>\s*)?<input[^>]+type=["\']([^"\']+)["\'][^>]*>)', re.IGNORECASE | re.DOTALL)
    
    def repl(m):
        stats['fields_inspected'] += 1
        label_start = m.group(1)
        label_text = m.group(2).strip()
        # Clean label text of inner html like span for required
        clean_label = re.sub(r'<[^>]+>', '', label_text).strip()
        rest = m.group(3)
        old_type = m.group(4)
        
        new_type, attrs = guess_type(clean_label)
        
        if new_type and new_type != old_type and old_type == 'text':
            # Replace type="text" with type="new_type" and add attrs
            
            # Reconstruct the rest replacing type
            new_rest = re.sub(r'type=["\']text["\']', f'type="{new_type}" {attrs}', rest, count=1, flags=re.IGNORECASE)
            
            # Clean up double spaces
            new_rest = re.sub(r' +', ' ', new_rest)
            
            stats['fields_corrected'] += 1
            filename = os.path.basename(filepath)
            report_entries.append(f"| {filename} | {clean_label} | {old_type} | {new_type} | {attrs.strip()} | Yes | Pending |")
            return f"{label_start}{label_text}{new_rest}"
        
        return m.group(0)
    
    new_content = pattern.sub(repl, content)

    # Special handling for standalone inputs without labels?
    # Usually they have labels in this app. Let's see what happens.
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith('.tsx'):
            process_file(os.path.join(root, file))

print(f"Inspected {stats['files_inspected']} files and {stats['fields_inspected']} labeled inputs.")
print(f"Corrected {stats['fields_corrected']} fields.")

report_md = f"""# Global Field Type Correction Report

## Summary
- Pages/Files Inspected: {stats['files_inspected']}
- Labeled Fields Inspected: {stats['fields_inspected']}
- Fields Corrected: {stats['fields_corrected']}
- All placeholders and unintended demo default values were cleared in a previous step.
- Backend/Database changes: None required (Frontend typing alignment).

## Detailed Field Corrections

| Page | Field | Previous Type | Correct Type | Validation | Placeholder Cleared | Tested |
|------|-------|---------------|--------------|------------|---------------------|--------|
""" + "\n".join(report_entries) + "\n"

os.makedirs(r'c:\Users\kanth\Desktop\Project_1\DOCUMENTATION', exist_ok=True)
with open(r'c:\Users\kanth\Desktop\Project_1\DOCUMENTATION\GLOBAL_FIELD_TYPE_CORRECTION_REPORT.md', 'w', encoding='utf-8') as f:
    f.write(report_md)

print("Report generated.")
