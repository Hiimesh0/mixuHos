# 06 — EXISTING PATIENT LOOKUP & WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Portal**: [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) & [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx)  
**Primary Operators**: Receptionists, OPD Doctors, Billing Executives, Ward Nurses  
**Status**: **Authoritative Operating Standard**

---

## 1. Operational Overview

When an existing patient returns to Mixu Hospital for follow-up, repeat consultation, diagnostic investigation, or inpatient admission, operators must **never create a second UHID**. The application provides 5 distinct search and lookup channels to retrieve the patient's record, review longitudinal medical history, update contact details, and start new encounters.

```
                      +------------------------------------------+
                      |   EXISTING PATIENT LOOKUP CHANNELS       |
                      +--------------------+---------------------+
                                           |
    +-------------------+------------------+------------------+-------------------+
    |                   |                  |                  |                   |
    v                   v                  v                  v                   v
[ CHANNEL 1 ]       [ CHANNEL 2 ]      [ CHANNEL 3 ]      [ CHANNEL 4 ]       [ CHANNEL 5 ]
Top Search Bar      Device Camera      Gallery QR File    Search Modal List   List View Screen
(UHID / Mobile)     Barcode Scanner    Image Decoder      Multi-field Filter  (/patient-reg-list)
    |                   |                  |                  |                   |
    +-------------------+------------------+------------------+-------------------+
                                           |
                                           v
                      +------------------------------------------+
                      |   PATIENT RECORD LOADED INTO EMR         |
                      |   - Demographics pre-filled in form      |
                      |   - UHID locked to prevent mutation      |
                      |   - Edit Mode activated                  |
                      +--------------------+---------------------+
                                           |
                     +---------------------+---------------------+
                     |                                           |
                     v                                           v
       [ UPDATE DEMOGRAPHICS ]                     [ VIEW CLINICAL TIMELINE ]
       - Modify address / phone                    - Click "View Patient Past History"
       - Change insurance details                  - Navigates to /patient-past-info
       - Click [ Update Patient Record ]           - Inspect past admissions, echo, labs
```

---

## 2. The 5 Patient Search & Retrieval Channels

### Channel 1: Top Quick Search Bar
- **Location**: Top of [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
- **Supported Query Formats**:
  - Exact UHID: `UHID-1001`, `1001`
  - Mobile Number: `9825100001`
  - Patient Full Name or Surname: `Roy`, `Ritu`, `Choudhury`
- **Action**: Enter query and press `Enter` (or click **Lookup**).
- **Outcome**:
  - If single match: Patient data populates the form immediately.
  - If multiple matches: Opens the **Search Results Modal** displaying all matching patients with age, gender, mobile number, and registration date. Click **Load Patient** on the desired row.

---

### Channel 2: Device Camera Barcode Scanner
- **Location**: Click the blue **Scan** button (with barcode icon) next to the search input.
- **Hardware Requirement**: Mobile device camera, laptop webcam, or USB 2D barcode scanner.
- **Workflow**:
  1. Clicking **Scan** opens the full-screen camera preview modal.
  2. The system requests camera permissions and activates the continuous video stream via `@zxing/library`.
  3. Hold the patient's physical card, printed wristband, or thermal sticker in front of the lens.
  4. The decoder detects the CODE128 barcode, emits a success audio chime, automatically parses the UHID, closes the modal, and populates the patient's record.

---

### Channel 3: Gallery QR / Barcode Image File Upload
- **Location**: Click the **Upload QR** button next to the camera scanner.
- **Usage**: When a patient carries a photo of their hospital card on their smartphone or has an electronic PDF/screenshot.
- **Workflow**:
  1. Click **Upload QR** to launch the device's native file picker.
  2. Select the image file (`.png`, `.jpeg`, `.webp`).
  3. System renders the image onto an off-screen canvas, scans for 1D/2D barcodes, decodes the embedded UHID, and loads the patient.

---

### Channel 4: Search Results Modal & Advanced Filter
- **Location**: If search query returns multiple records, or when clicking the magnifying glass icon.
- **Features**:
  - Tabular list showing UHID, Name, Age/Sex, Contact, Doctor, City.
  - Quick-action buttons per row:
    - **Load**: Populates registration form.
    - **View History**: Opens the Encounter History popup.
    - **Bill**: Opens the Dynamic OPD Bill Generator.
    - **Sticker**: Generates thermal wristband PDF.

---

### Channel 5: Full-Screen Patient List View
- **Location**: Click the **List View** button on the registration header or navigate to [`/patient-registration-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistrationList/PatientRegistrationList.tsx).
- **Features**:
  - Full-screen table containing all 58 registered patients in the database.
  - Real-time search filter with pagination (10, 25, 50 rows per page).
  - Shows active admission badge for hospitalized patients.
  - Clicking any patient row redirects to [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) with that patient loaded in edit mode.

---

## 3. Updating Existing Patient Demographics

When an existing patient record is loaded:
1. The primary button label changes from `Register / Save Patient` to **Update Patient Record**.
2. A secondary button **Cancel Edit** appears.
3. The **UHID** field becomes locked to preserve relational integrity across existing bills and admissions.
4. The operator can update:
   - Mobile numbers and address details.
   - Attending doctor or referral doctor.
   - TPA insurance company or policy numbers.
   - Demographic categories.
5. Click **Update Patient Record**.
6. The system executes an HTTP PUT to [`/api/patients/<uhid>/`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/urls.py).
7. The record updates atomically in [`backend/data/patients.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/patients.json), and a green confirmation alert confirms the update.

---

## 4. Accessing Historical Medical & Financial Data

Once an existing patient is loaded, the operator has instant access to three deep medical views:

### 1. Longitudinal Timeline ([`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx))
Click the blue **View Patient Past History** button on the registration screen (or navigate to `/patient-past-info?id=UHID-XXXX`). This module aggregates the patient's entire hospital lifecycle into an interactive clinical timeline:
- **Past Admissions Tab**: Chronological list of all IPD admissions, admitting doctor, ward, bed number, admission date, discharge date, and length of stay.
- **OPD Encounters Tab**: Prior clinical evaluations, diagnosis notes, and follow-up advice.
- **Diagnostic Reports Tab**: Comprehensive list of 2D Echocardiography studies and pathology tests with PDF view buttons.
- **Billing History Tab**: Summary of all historic invoices, total billed amount, advance deposits, and settlement status.

### 2. Clinical Notes & Progress Orders ([`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx))
- Displays doctor clinical notes, chief complaints, physical findings, and systemic examination records.
- Allows recording of a new daily clinical note without changing patient demographics.

### 3. Historical Bill Search & Reprinting
- Click **Print Existing Bill** on the registration header to retrieve past OPD invoices.
- Selecting an invoice number (e.g., `BILL-000001`) opens [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx) for instant reprinting of the tax invoice.

