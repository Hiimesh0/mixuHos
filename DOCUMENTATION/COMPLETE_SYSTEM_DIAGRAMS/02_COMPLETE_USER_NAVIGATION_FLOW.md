# MIXU INFOSYSTEM — COMPLETE USER NAVIGATION FLOW

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `NAV-FLOW-02`  
**Status:** Complete Forensic Navigation Trace  

---

## 1. GLOBAL NAVIGATION ARCHITECTURE

The application implements a persistent collapsible sidebar navigation paired with dynamic route-to-route transitions carrying patient context via URL query parameters (`?uhid=`, `?admId=`, `?ipd=`, `?id=`).

```mermaid
flowchart TD
    START(["User Enters Application"]) --> AUTH{"Authentication Check"}
    AUTH -- "Session Present / Bypass" --> DASH["Default View / Patient Registration (/patient-registration)"]
    AUTH -- "Logged Out" --> LOGIN["Login Page (/login)"]
    LOGIN -- "Valid Credentials" --> DASH

    subgraph SIDEBAR["Global Sidebar Navigation Categories"]
        direction TB
        CAT_REG["1. Registration & Front Desk"]
        CAT_CLIN["2. Clinical & Medical Care"]
        CAT_IPD["3. Inpatient & Ward Care"]
        CAT_BILL["4. Billing & Cashier Desk"]
        CAT_MAST["5. Master Configuration"]
        CAT_CERT["6. Certificates & Legal"]
        CAT_INFRA["7. Hospital Infrastructure"]
    end

    DASH --> SIDEBAR

    %% Registration Category
    CAT_REG --> P_REG["Patient Registration (/patient-registration)"]
    CAT_REG --> P_LIST["Patient Registration List (/patient-registration-list)"]
    CAT_REG --> P_STICKER["Patient Barcode / Sticker Modal"]

    %% Clinical Category
    CAT_CLIN --> P_HIST["Patient Clinical History (/patient-history)"]
    CAT_CLIN --> P_PAST["Patient Past Info (/patient-past-info)"]
    CAT_CLIN --> P_DVP["Dr. Visit & Procedure (/dr-visit-procedure)"]
    CAT_CLIN --> P_INV["Investigation Ordered (/investigation-ordered)"]
    CAT_CLIN --> P_ECHO["Echo Report Cardiology (/echo-report)"]
    CAT_CLIN --> P_OT["OT Entry Surgery (/ot-entry)"]

    %% Inpatient Category
    CAT_IPD --> P_INDOOR["Indoor Option (/indoor-option)"]
    CAT_IPD --> P_INDSUM["Indoor Summary Chart (/indoor-summary)"]
    CAT_IPD --> P_INDREG["Indoor Register (/indoor-register)"]
    CAT_IPD --> P_DISCH["Discharge Card (/discharge-card)"]
    CAT_IPD --> P_ROOMST["Room Status Board (/room-status)"]

    %% Billing Category
    CAT_BILL --> P_BILL["OPD Billing Desk (/billing)"]
    CAT_BILL --> P_IPDBILL["Inpatient Bill (/inpatient-bill)"]
    CAT_BILL --> P_DEP["Deposit Entry (/deposit-entry)"]
    CAT_BILL --> P_REC["Inpatient Receipt (/inpatient-receipt)"]
    CAT_BILL --> P_PART["Part Payment (/part-payment)"]
    CAT_BILL --> P_PREV["Bill Preview Modal (/bill-preview)"]

    %% Masters Category
    CAT_MAST --> M_DOC["Doctor Master (/doctor-master)"]
    CAT_MAST --> M_MED["Medicine Master (/medicine-master)"]
    CAT_MAST --> M_BED["Bed Master (/bed-master)"]
    CAT_MAST --> M_ROOM["Room Type Master (/room-type-master)"]
    CAT_MAST --> M_OPDCHG["OPD Charges Master (/opd-charges-master)"]
    CAT_MAST --> M_OPDPRF["OPD Charges Profile (/opd-charges-profile)"]
    CAT_MAST --> M_TEMPL["Report Template Master (/report-template)"]
    CAT_MAST --> M_VISTYP["Visiting Type Master (/visiting-type-master)"]
    CAT_MAST --> M_VSHDR["Visit Procedure Header Master (/visit-procedure-header-master)"]
    CAT_MAST --> M_DEPT["Department Master (/department-master)"]
    CAT_MAST --> M_INS["Insurance Company Master (/insurance-company-master)"]
    CAT_MAST --> M_SHORT["Short Form Master (/short-form-master)"]
    CAT_MAST --> M_ADV["Advice Master (/advice-master)"]
    CAT_MAST --> M_STD["Standard Prescription Master (/standard-prescription-master)"]

    %% Certificates Category
    CAT_CERT --> C_MED["Medical Certificate (/medical-certificate)"]
    CAT_CERT --> C_DEATH["Death Certificate (/death-certificate)"]
    CAT_CERT --> C_MLC["MLC Certificate (/mlc-certificate)"]
    CAT_CERT --> C_TMPL["Certificate Template (/certificate-template)"]

    %% Infrastructure Category
    CAT_INFRA --> I_CONT["Contact List (/contact-list)"]
    CAT_INFRA --> I_COMM["Intercomm Display (/intercomm-display)"]
    CAT_INFRA --> I_TODAY["Today Report Dashboard (/today-report-dashboard)"]
```

---

## 2. CROSS-MODULE TRANSITION GRAPH & PARAMETER PASSING

The application passes context across pages using React Router navigation with URL parameters:

```mermaid
flowchart LR
    P_REG["Patient Registration<br/>(/patient-registration)"]
    P_LIST["Patient List<br/>(/patient-registration-list)"]
    P_HIST["Patient History<br/>(/patient-history)"]
    P_PAST["Patient Past Info<br/>(/patient-past-info)"]
    P_BILL["OPD Billing<br/>(/billing)"]
    P_INDOOR["Indoor Option<br/>(/indoor-option)"]
    P_DVP["Dr Visit Procedure<br/>(/dr-visit-procedure)"]
    P_IPDBILL["Inpatient Bill<br/>(/inpatient-bill)"]
    P_DEP["Deposit Entry<br/>(/deposit-entry)"]
    P_DISCH["Discharge Card<br/>(/discharge-card)"]

    %% Registration transitions
    P_REG -- "Click 'View List'" --> P_LIST
    P_REG -- "Save & Open History (?uhid=)" --> P_HIST
    P_REG -- "Quick Bill (?patientId=)" --> P_BILL
    P_REG -- "Admit Patient (?uhid=)" --> P_INDOOR

    %% List transitions
    P_LIST -- "Row Action: View History (?uhid=)" --> P_HIST
    P_LIST -- "Row Action: Past Info (?uhid=)" --> P_PAST
    P_LIST -- "Row Action: Edit Patient (?id=)" --> P_REG
    P_LIST -- "Row Action: Bill Patient (?uhid=)" --> P_BILL

    %% History transitions
    P_HIST -- "Click 'Log Visit / Procedure' (?uhid=)" --> P_DVP
    P_HIST -- "Click 'Open Billing' (?uhid=)" --> P_BILL
    P_HIST -- "Click 'Admit Patient' (?uhid=)" --> P_INDOOR

    %% Indoor Option transitions
    P_INDOOR -- "Click 'Dr. Visit / Round' (?admId=&uhid=)" --> P_DVP
    P_INDOOR -- "Click 'Generate Interim Bill' (?admId=&ipd=)" --> P_IPDBILL
    P_INDOOR -- "Click 'Collect Deposit' (?admId=&uhid=)" --> P_DEP
    P_INDOOR -- "Click 'Process Discharge' (?admId=&ipd=)" --> P_DISCH
```

---

## 3. COMPLETE PAGE-TO-PAGE NAVIGATION SPECIFICATION TABLE

| Source Page | Trigger Control | Event Handler | Target Page | Parameters Passed | Purpose |
|:---|:---|:---|:---|:---|:---|
| `/patient-registration` | "Patient List" Header Button | `navigate('/patient-registration-list')` | `/patient-registration-list` | None | Review table of all 58 registered patients |
| `/patient-registration` | "View History" Button | `navigate('/patient-history?uhid=' + uhid)` | `/patient-history` | `?uhid=UHID-1001` | Review consultation history for saved patient |
| `/patient-registration` | "Admit Patient" Button | `navigate('/indoor-option?uhid=' + uhid)` | `/indoor-option` | `?uhid=UHID-1001` | Direct admission & bed assignment |
| `/patient-registration` | "Print Sticker" Button | `setShowStickerModal(true)` | Modal Overlay | None | Thermal 24-sticker sheet PDF preview |
| `/patient-registration` | "Camera Scan" Button | `setShowBarcodeModal(true)` | Modal Overlay | None | HTML5 live webcam barcode scan |
| `/patient-registration-list` | Action Button "History" | `navigate('/patient-history?uhid=' + row.uhid)` | `/patient-history` | `?uhid=UHID-1001` | Inspect past visits and prescriptions |
| `/patient-registration-list` | Action Button "Past Info" | `navigate('/patient-past-info?uhid=' + row.uhid)` | `/patient-past-info` | `?uhid=UHID-1001` | Review previous hospital stays |
| `/patient-registration-list` | Action Button "Edit" | `navigate('/patient-registration?id=' + row.id)` | `/patient-registration` | `?id=PAT-000001` | Load demographic form for editing |
| `/patient-registration-list` | Action Button "Bill" | `navigate('/billing?patientId=' + row.id)` | `/billing` | `?patientId=PAT-000001` | Generate OPD invoice |
| `/patient-history` | "Log Dr Visit" Button | `navigate('/dr-visit-procedure?uhid=' + uhid)` | `/dr-visit-procedure` | `?uhid=UHID-1001` | Record clinical round or procedure |
| `/patient-history` | "Admit Patient" Button | `navigate('/indoor-option?uhid=' + uhid)` | `/indoor-option` | `?uhid=UHID-1001` | Transition outpatient to inpatient status |
| `/indoor-option` | "Dr. Visit & Procedure" Tab | `navigate('/dr-visit-procedure?admId=' + adm.id)` | `/dr-visit-procedure` | `?admId=ADM-000001&ipd=IPD-001` | Add visiting charge to inpatient ledger |
| `/indoor-option` | "Inpatient Bill" Action | `navigate('/inpatient-bill?admId=' + adm.id)` | `/inpatient-bill` | `?admId=ADM-000001&ipd=IPD-001` | Calculate bed + doctor + medicine bill |
| `/indoor-option` | "Deposit Entry" Action | `navigate('/deposit-entry?admId=' + adm.id)` | `/deposit-entry` | `?admId=ADM-000001&uhid=UHID-1001` | Record interim payment / advance deposit |
| `/indoor-option` | "Discharge Card" Action | `navigate('/discharge-card?admId=' + adm.id)` | `/discharge-card` | `?admId=ADM-000001&ipd=IPD-001` | Generate clinical discharge summary |
| `/inpatient-bill` | "View Receipt" Button | `navigate('/inpatient-receipt?receiptNo=' + rNo)` | `/inpatient-receipt` | `?receiptNo=RCP-000001` | Formal receipt print layout |
| `/inpatient-bill` | "Preview Bill" Button | `setShowBillPreview(true)` | Modal Overlay | None | Formatted A4 invoice preview |
| `/echo-report` | "Print Report" Button | `handleGeneratePdf()` | In-Memory PDF | None | A4 Echo Cardiology Study document |

---

## 3. MODALS, POPUPS & OVERLAYS INVENTORY

The following modal components operate within parent route contexts without altering browser URLs:

1. **Barcode & QR Camera Scanner Modal (`BarcodeCameraModal.tsx`)**:
   - *Parent*: `PatientRegistration.tsx`
   - *Trigger*: "Scan Card / Barcode" button
   - *Capability*: Accesses user media (`navigator.mediaDevices.getUserMedia`), streams video, decodes Code 128 / QR codes via ZXing, extracts UHID, and populates form fields.
2. **Patient Sticker Preview Modal**:
   - *Parent*: `PatientRegistration.tsx`
   - *Trigger*: "Print Sticker" button
   - *Capability*: Renders 24-sticker Avery sheet format with patient barcode, UHID, age, gender, and registration timestamp.
3. **Bill Preview Modal (`BillPreview.tsx`)**:
   - *Parent*: `InpatientBill.tsx`, `Billing.tsx`
   - *Trigger*: "Preview Bill / Print" button
   - *Capability*: Renders hospital emblem, header, patient details, tabulated charges, tax calculations, and signature blocks.
4. **Delete Confirmation Dialogs**:
   - *Parents*: `DrVisitProcedure.tsx`, `DoctorMaster.tsx`, `MedicineMaster.tsx`, `BedMaster.tsx`
   - *Trigger*: Trash icon buttons
   - *Capability*: Native `window.confirm` modal displaying record ID and confirmation prompt before deletion.

