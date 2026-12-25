# Patient Registration (PD.jpg) Analysis

## 1. Screenshot Purpose
To capture demographic, contact, and administrative details for a new patient registering at the hospital, resulting in the generation of a Unique Hospital Identification (UHID).

## 2. Workflow Position
This is the very first step in a patient's journey, functioning as the entry point before an OPD visit or an IPD admission.

## 3. Dependencies
- **Master Data:** Hospital Doctors, Reference Doctors, City/State lists, Religion, Category.

## 4. Fields
**Demographics:**
- UHID (Auto-generated/Read-only)
- Name (First*, Middle, Last)
- Birth Date
- Age* (Value and Unit: Days/Months/Years)
- Sex
- Wedding Date
- Religion
- Weight
- Height (cms)
- Marital Status
- Language
- Photograph (Upload)

**Administrative:**
- 1StRegDate & Case Dt
- Category (e.g., NEW)
- Hospital Dr* (Consulting Doctor)
- Reference By

**Communication:**
- Mobile*
- Residence, Office, Other, Email
- Auto SMS (Checkbox)

**Address:**
- Address (Line 1)
- Area, City, State, Pin Code

**Other Details:**
- Estimate, Aadhar No, Pan No
- Membership Id, Employee Id, Occupation, Spouse Occupation
- Company Name, Education, Mediclaim, Remark

*(Fields marked with * appear to be mandatory based on the screenshot).*

## 5. Buttons & Actions
- Navigation (First, Prev, Next, Last)
- Pt List (Patient List)
- Search (Binoculars icon)
- Folder
- Multi Sticker, Sticker (Print controls)
- LH
- Add (Create New)
- Update (Save changes)
- Exit
- Change / Reference Dr (For updating reference doctor)
- Select Picture / Clear (For photograph)

## 6. Tables
- None directly on this screen.

## 7. Inputs
- Text inputs, Date pickers, Dropdowns.

## 8. Outputs
- UHID generation.
- Print commands for stickers/folders.

## 9. Navigation
- Can jump to Patient List or search for existing patients.

## 10. Business Rules
- Age and DOB are likely linked (changing one updates the other).
- Mobile number and Name are mandatory.
- Hospital Doctor is mandatory.
- A new registration is assigned a "NEW" category and a unique UHID.

## 11. Unknowns
- What does the "LH" button do?
- Does "Folder" print a physical patient file cover?
- What does the dropdown with "40" next to "Folder" signify? (Perhaps sticker count or a template ID?)
