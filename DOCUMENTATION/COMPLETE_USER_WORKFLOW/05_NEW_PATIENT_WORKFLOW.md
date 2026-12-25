# 05 — NEW PATIENT REGISTRATION WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Portal**: [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx)  
**Primary Operators**: Receptionists, Registration Desk Clerks, Front Office Executives  
**Status**: **Authoritative Operating Standard**

---

## 1. Operational Overview

New Patient Registration is the primary gateway for all clinical encounters at Mixu Hospital. It establishes a permanent medical record, allocates a permanent **Universal Hospital Identification (UHID)** number, registers basic demographics, records insurance details, prints thermal barcode identification wristband/stickers, and optionally generates the initial outpatient consultation invoice.

```
[ FRONT DESK ] ---> Open /patient-registration
                         |
                         v
[ STEP 1 ] --------> Enter Core Demographics (Name, Age, Sex, Phone, Doctor)
                         |
                         v
[ STEP 2 ] --------> (Optional) Expand Accordions: Address, Clinical, Insurance
                         |
                         v
[ STEP 3 ] --------> Click [ Register / Save Patient ]
                         |
                         +---> Record written to backend/data/patients.json
                         +---> Generates sequential UHID (e.g. UHID-1059)
                         |
                         v
[ POST-SAVE ] -----> Green Success Banner displayed with Quick Action Buttons:
                         |
                         +---> [ Print Sticker ] -> Generates PDF Barcode Wristband
                         +---> [ Bill ]          -> Opens Dynamic Bill Generation Modal
                         +---> [ List View ]     -> Opens Full-Screen Tabular Catalog
                         +---> [ Past History ]  -> Opens /patient-past-info
```

---

## 2. Step-by-Step Operating Guide

### Step 1: Open the Registration Screen
- Navigate to the sidebar and click **Patient Registration** under the *Working Modules* section.
- Alternatively, direct browser navigation to [`http://localhost:4173/mixuHos/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
- If the form currently displays data from a previous patient, click **Register New Patient** or **Clear Form** at the top right to reset all fields.

---

### Step 2: Form Fields & Validation Rules

#### Section A: Core Patient Information (Top Section)
| Field Name | Input Type | Required? | Description & Validation Rules |
| :--- | :---: | :---: | :--- |
| **UHID** | Text (Read-Only) | Auto | Automatically displays the next allocated UHID (e.g., `UHID-1059`). Cannot be manually overwritten during new registration. |
| **Title** | Dropdown | Yes | Select appropriate title: `Mr.`, `Mrs.`, `Ms.`, `Master`, `Baby`, `Dr.`. |
| **First Name** | Text | **Mandatory** | Patient's first name (alphabetic characters only). |
| **Middle Name** | Text | Optional | Father's or husband's name. |
| **Last Name** | Text | **Mandatory** | Family surname. |
| **Gender** | Radio / Dropdown | **Mandatory** | `Male`, `Female`, or `Other`. Auto-defaults based on selected title (`Mr.` &rarr; Male, `Mrs.` &rarr; Female). |
| **Age** | Number | **Mandatory** | Patient's age in years (1 to 120). |
| **Birth Date** | Date Picker | Optional | Patient's date of birth. Entering a birthdate automatically calculates the age. |
| **Blood Group** | Dropdown | Optional | Options: `A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-`, `Unknown`. |
| **Mobile Number** | Tel (10 digits) | **Mandatory** | Primary contact number. Used for SMS alerts and patient search. |
| **Alternate Mobile**| Tel (10 digits) | Optional | Relative / emergency contact number. |
| **Marital Status** | Dropdown | Optional | `Single`, `Married`, `Divorced`, `Widowed`. |
| **Consulting Doctor**| Dropdown | **Mandatory** | Select attending physician from [`backend/data/doctors.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/doctors.json) (e.g. *Dr. Nilesh Mahale*). |

#### Section B: Address Details (Accordion 1)
*Click the accordion header "Address Details" to expand:*
| Field Name | Input Type | Description |
| :--- | :---: | :--- |
| **Address Line 1** | Text | House / Flat / Street address. |
| **Area / Locality**| Text | Neighborhood or landmark. |
| **City** | Text | City of residence (e.g., *Surat*, *Ahmedabad*, *Navsari*). |
| **Pin Code** | Text (6 digits) | Postal code. |
| **District** | Text | Revenue district. |
| **State** | Text | State (defaults to *Gujarat*). |
| **Country** | Text | Country (defaults to *India*). |

#### Section C: Demographics & Clinical Information (Accordion 2)
*Click the accordion header "Demographics & Clinical" to expand:*
| Field Name | Input Type | Description |
| :--- | :---: | :--- |
| **Reference By** | Text / Dropdown | Referral doctor, clinic, or self-walk-in source. |
| **Religion** | Text | Religious affiliation (for dietary/cultural care). |
| **Category** | Dropdown | Tariff category: `General`, `Staff`, `Trust / BPL`, `VIP`. |
| **Case Type** | Dropdown | `Routine`, `Emergency`, `Medico-Legal (MLC)`. |

#### Section D: Identification & Mediclaim (Accordion 3)
*Click the accordion header "Other Details & Identification" to expand:*
| Field Name | Input Type | Description |
| :--- | :---: | :--- |
| **Aadhar Number** | Text (12 digits) | National citizen identity number. |
| **PAN Number** | Text (10 chars) | Tax identification number. |
| **Mediclaim / TPA**| Text | Name of health insurance company (e.g. *Star Health*, *Bajaj Allianz*). |
| **Policy / Card No**| Text | TPA health insurance policy identifier. |

---

### Step 3: Saving the Patient Record
1. Verify that all mandatory fields (First Name, Last Name, Age, Gender, Mobile, Consulting Doctor) are completed.
2. Click the primary button: **Register / Save Patient** (or press `Enter` from the last active input field).
3. The button state changes to `Saving to JSON...`.
4. The system sends an HTTP POST request to [`/api/patients/`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/urls.py).
5. The backend validates the payload, locks [`patients.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/patients.json), assigns the sequential UHID, writes the record, and returns `HTTP 201 Created`.
6. The UI flashes a green dismissible notification:  
   `✓ Patient registered successfully! UHID: UHID-1059`

---

## 3. Post-Registration Action Suite

Immediately following successful patient registration, the top notification bar reveals four one-click clinical action buttons:

### Action 1: Print Patient Sticker (`Print Sticker`)
- **Mechanism**: Calls [`openPatientStickerPdf()`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/patientStickerGenerator.ts).
- **Output**: Generates a standard 50mm × 25mm thermal wristband/file sticker PDF in a new tab featuring:
  - Hospital Emblem and Name ("Mixu Infosystem Hospital")
  - Patient Full Name, Age, and Sex
  - Clean CODE128 Barcode encoding the exact UHID
  - Attending Consultant Doctor & Registration Date
- **Usage**: Affix to physical OPD case paper or inpatient wristband.

### Action 2: Generate OPD Consultation Bill (`Bill`)
- **Mechanism**: Opens the inline **Dynamic Bill Modal** directly on the registration page.
- **Features**:
  - Automatically loads the newly registered patient's UHID and demographics.
  - Automatically adds the Consulting Doctor's standard consultation fee (e.g. *Rs. 500*).
  - Operator can add extra services via dropdown (*Dressing, ECG, Injection*).
  - Operator can enter discount percentage or amount with required justification remarks.
  - Click **Print Bill (A4 PDF)** to generate the official tax invoice and collect payment.

### Action 3: Open Patient Past History (`View Patient Past History`)
- **Mechanism**: Navigates to [`/patient-past-info?id=UHID-1059`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx).
- **Purpose**: Initializes the patient's longitudinal clinical file where subsequent doctor notes, lab orders, echocardiography studies, and inpatient admissions will be linked.

### Action 4: Verify in Full Patient List (`List View`)
- **Mechanism**: Navigates to [`/patient-registration-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistrationList/PatientRegistrationList.tsx).
- **Purpose**: Displays the complete tabular directory of all registered patients, with pagination, instant search, and export options.

---

## 4. Common Operating Pitfalls & Troubleshooting

| Issue / Error | Root Cause | Operator Solution |
| :--- | :--- | :--- |
| **"Please fill in all required fields"** | Missing First Name, Age, Gender, Mobile, or Doctor. | Look for red borders around inputs; complete mandatory fields before clicking Save. |
| **Form doesn't clear after registration** | Form retains previous patient data. | Click **Register New Patient** button at the top header to reset all inputs to blank. |
| **Mobile number already exists** | Patient has previously registered at the hospital. | Use the top Search bar to search by mobile number and load the existing record instead of creating duplicate UHID. |
| **Camera scanner doesn't open** | Browser camera permissions denied or device lacks webcam. | Allow camera access in browser URL bar permissions, or use manual UHID text lookup. |

