# 16 — COMPLETE MERMAID WORKFLOW FLOWCHARTS

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: 10 High-Resolution Visual Flowcharts Covering Every Clinical, Operational & Financial Track  
**Format**: Valid Standard Mermaid Flowcharts (`flowchart TD` / `flowchart LR`)  
**Status**: **Authoritative Visual Architecture**

---

## 1. Master Hospital End-to-End Workflow

```mermaid
flowchart TD
    Start(["Patient Arrives at Hospital"]) --> CheckReg{"Is Patient Registered?"}
    
    CheckReg -->|"No (New Patient)"| NewReg["1. Patient Registration<br/>(/patient-registration)"]
    NewReg --> GenUHID["Generate UHID & Print Barcode Sticker"]
    
    CheckReg -->|"Yes (Existing)"| SearchPat["Search by Phone / Barcode / UHID"]
    SearchPat --> LoadPat["Load Patient Details into Form"]
    
    GenUHID --> Triage{"Clinical Triage Decision"}
    LoadPat --> Triage
    
    Triage -->|"Outpatient Care"| OPDTrack["Branch A: OPD Pathway"]
    Triage -->|"Hospitalization Required"| IPDTrack["Branch B: IPD Pathway"]
    
    subgraph OPD_Branch ["Outpatient Track"]
        OPDTrack --> OPDConsult["2. Doctor Consultation<br/>(/patient-history)"]
        OPDConsult --> OPDDiag{"Diagnostics Needed?"}
        OPDDiag -->|"Yes"| OPDLab["Pathology Orders (/investigation-ordered)<br/>Echo Scans (/echo-report)"]
        OPDDiag -->|"No"| OPDBill["3. OPD Billing & Payment<br/>(/billing & /bill-preview)"]
        OPDLab --> OPDBill
        OPDBill --> OPDPrescription["Prescription Dispensed<br/>(/standard-prescription-master)"]
        OPDPrescription --> OPDDeparture(["Patient Departs with Follow-up Date"])
    end
    
    subgraph IPD_Branch ["Inpatient Track"]
        IPDTrack --> CheckBed{"Check Live Bed Status<br/>(/room-status)"}
        CheckBed -->|"Bed Available"| IPDAdm["4. Inpatient Admission<br/>(/indoor-register)"]
        CheckBed -->|"All Beds Full"| TransferOut(["Refer to Other Facility"])
        
        IPDAdm --> OccupyBed["Bed Marked 'Occupied' in beds.json"]
        OccupyBed --> DepEntry["5. Collect Advance Deposit<br/>(/deposit-entry)"]
        DepEntry --> IndoorHub["6. Indoor Option Command Hub<br/>(/indoor-option 20 Cards)"]
        
        IndoorHub --> DailyCare["Daily Doctor Rounds & Procedures<br/>(/dr-visit-procedure)"]
        IndoorHub --> OTProg["Surgery & Operative Notes<br/>(/ot-entry)"]
        IndoorHub --> LabProg["Diagnostic Tests<br/>(/investigation-ordered)"]
        
        DailyCare --> ClinicalDisch{"Physician Authorizes Discharge?"}
        OTProg --> ClinicalDisch
        LabProg --> ClinicalDisch
        
        ClinicalDisch -->|"No (Continue Care)"| IndoorHub
        ClinicalDisch -->|"Yes (Ready)"| DischCard["7. Clinical Discharge Summary<br/>(/discharge-card)"]
        
        DischCard --> IPDFinalBill["8. Final Consolidated Bill<br/>(/inpatient-bill)"]
        IPDFinalBill --> IPDReceipt["9. Settle Balance & Issue Receipt<br/>(/inpatient-receipt)"]
        IPDReceipt --> BedRelease["10. De-allocate Bed in beds.json<br/>(Bed resets to 'Available')"]
        BedRelease --> IPDDeparture(["Patient Departs Hospital with Gate Pass"])
    end
```

---

## 2. New Patient Registration Workflow

```mermaid
flowchart TD
    A(["Front Desk Operator Opens Screen"]) --> B["Open /patient-registration"]
    B --> C["Verify System Allocated Next Sequential UHID"]
    C --> D["Enter Mandatory Core Details:<br/>First Name, Last Name, Age, Sex, Mobile, Doctor"]
    D --> E{"Optional Details Provided?"}
    
    E -->|"Yes"| F["Expand Accordions:<br/>Address, Demographics, Insurance / TPA"]
    E -->|"No"| G["Click 'Register / Save Patient'"]
    F --> G
    
    G --> H["Frontend POST Request to /api/patients/"]
    H --> I["Backend Writes Record into patients.json"]
    I --> J["Green Notification Banner Displayed with UHID"]
    
    J --> K{"Post-Registration Actions"}
    K -->|"Thermal Label"| L["Click 'Print Sticker'<br/>(Generates 50x25mm Barcode PDF)"]
    K -->|"OPD Invoice"| M["Click 'Bill'<br/>(Opens Dynamic Bill Modal)"]
    K -->|"Full Directory"| N["Click 'List View'<br/>(Navigates to /patient-registration-list)"]
    K -->|"Clinical Timeline"| O["Click 'View Patient Past History'<br/>(Navigates to /patient-past-info)"]
    
    L --> P(["Hand Sticker & Case File to Patient"])
    M --> P
```

---

## 3. Existing Patient Retrieval Workflow

```mermaid
flowchart TD
    A(["Returning Patient Arrives"]) --> B["Open /patient-registration"]
    B --> C{"Select Search Channel"}
    
    C -->|"Channel 1: Quick Search"| D["Enter Mobile Number or UHID into Search Bar"]
    C -->|"Channel 2: Device Camera"| E["Click 'Scan' -> Hold Physical Barcode to Camera"]
    C -->|"Channel 3: Gallery QR"| F["Click 'Upload QR' -> Select Photo from File Picker"]
    C -->|"Channel 4: Full Directory"| G["Click 'List View' -> Browse /patient-registration-list"]
    
    D --> H{"Single Match?"}
    E --> J["Barcode Decoded Automatically"]
    F --> J
    G --> K["Click Table Row to Load"]
    
    H -->|"Yes"| J
    H -->|"Multiple Matches"| I["Open Search Modal -> Click 'Load Patient'"]
    I --> J
    K --> J
    
    J --> L["Patient Form Loaded in EDIT MODE<br/>(UHID Field Locked)"]
    L --> M{"Action Needed?"}
    
    M -->|"Update Address / Contact"| N["Modify Fields & Click 'Update Patient Record'"]
    M -->|"Inspect Medical History"| O["Click 'View Patient Past History'<br/>(/patient-past-info?id=UHID)"]
    M -->|"Reprint Old Bill"| P["Click 'Print Existing Bill'<br/>(/bill-preview)"]
    M -->|"Start New Encounter"| Q["Click 'Bill' or Send to Doctor Chamber"]
    
    N --> R["Record Updated in patients.json"]
    O --> S(["Longitudinal Timeline Inspected"])
    P --> T(["Invoice Re-printed"])
```

---

## 4. Outpatient (OPD) Consultation & Billing Flow

```mermaid
flowchart TD
    A(["Patient at Front Desk"]) --> B["Register / Load Patient on /patient-registration"]
    B --> C["Select Consulting Doctor<br/>(System checks doctor fee in doctors.json)"]
    C --> D["Click 'Bill' -> Open Dynamic Bill Card"]
    D --> E["Collect OPD Consultation Fee (e.g. Rs. 500)"]
    E --> F["Print Thermal Sticker & A4 Receipt"]
    
    F --> G["Patient Proceeds to Doctor Chamber"]
    G --> H["Doctor Opens /patient-past-info & /patient-history"]
    H --> I["Doctor Records Vitals, Chief Complaints & Diagnosis"]
    
    I --> J{"Diagnostic Tests Required?"}
    J -->|"Pathology / Lab"| K["Dispatch Orders on /investigation-ordered"]
    J -->|"2D Echocardiography"| L["Conduct Ultrasound Scan on /echo-report"]
    J -->|"No Tests Needed"| M["Author Prescription on /standard-prescription-master"]
    
    K --> N["Phlebotomist Collects Specimen & Enters Results"]
    L --> O["Cardiologist Finalizes Signed Echo PDF"]
    
    N --> P["Patient Returns to Billing Desk"]
    O --> P
    M --> P
    
    P --> Q["Billing Officer Itemizes Extra Services on /billing"]
    Q --> R{"Apply Authorized Discount?"}
    R -->|"Yes"| S["Enter Discount + Mandatory Discount Remarks"]
    R -->|"No"| T["Compute Net Payable"]
    S --> T
    
    T --> U["Collect Payment & Generate Invoice (BILL-XXXXXX)"]
    U --> V["Print Official A4 Tax Invoice on /bill-preview"]
    V --> W(["Patient Collects Medicines & Departs"])
```

---

## 5. Inpatient (IPD) Hospitalization & Bed Occupancy Flow

```mermaid
flowchart TD
    A(["Admission Order Issued by Doctor"]) --> B["Open /room-status<br/>(Inspect Live 24-Bed Grid)"]
    B --> C{"Target Bed Vacant?"}
    
    C -->|"No"| D["Select Alternative Bed / Ward Category"]
    C -->|"Yes"| E["Open /indoor-register"]
    D --> E
    
    E --> F["Select Patient UHID<br/>(Auto-loads demographics)"]
    F --> G["Assign Admitting Consultant, Ward & Bed Code"]
    G --> H["Click 'Save Inpatient Admission'"]
    
    H --> I["Backend Creates ADM-XXXXXX in admissions.json"]
    H --> J["Backend Updates Target Bed in beds.json:<br/>status='Occupied', is_occupied=true"]
    
    I --> K["Open /deposit-entry"]
    K --> L["Collect Advance Deposit -> Generate DEP-XXXXXX"]
    L --> M["Open /indoor-option Hub with Patient Context"]
    
    subgraph Active_Hospitalization ["Daily Inpatient Management"]
        M --> N["Daily Consultant Rounds & Nursing Procedures<br/>(/dr-visit-procedure)"]
        M --> O["Surgical Scheduling & Anesthesia Log<br/>(/ot-entry & /operation-charges)"]
        M --> P["Diagnostic Laboratory Tracking<br/>(/investigation-ordered)"]
        M --> Q["Multi-Day Vital Curves & Charge Chart<br/>(/indoor-summary)"]
        M --> R["Installment Receipts<br/>(/part-payment)"]
    end
    
    N --> S{"Patient Ready for Discharge?"}
    O --> S
    P --> S
    
    S -->|"No"| M
    S -->|"Yes"| T["Author Discharge Card on /discharge-card"]
    T --> U["Final Consolidated Bill on /inpatient-bill"]
    U --> V["Collect Balance on /inpatient-receipt"]
    V --> W["Bed Status in beds.json Resets to 'Available'"]
    W --> X(["Patient Departs Hospital with Gate Pass"])
```

---

## 6. Doctor Visit & Bedside Procedure Workflow

```mermaid
flowchart TD
    A(["Ward Nurse / RMO Starts Shift"]) --> B["Open /dr-visit-procedure"]
    B --> C{"Patient Context Provided?"}
    
    C -->|"From /indoor-option"| D["Patient Context Auto-Loaded via URL Params"]
    C -->|"Direct Navigation"| E["Select Inpatient from Top Dropdown<br/>(Filters active admissions)"]
    
    D --> F["Form Activated for Patient"]
    E --> F
    
    F --> G{"Entry Method"}
    G -->|"Fast Doctor Visit"| H["Click '+ + Dr. Visit' Button<br/>(Sets Consultant Round, Rs. 750, Qty: 1)"]
    G -->|"Fast Bedside Procedure"| I["Click '+ + Procedure' Button<br/>(Sets Nursing Care, Rs. 350, Qty: 1)"]
    G -->|"Custom Service Entry"| J["Manually Select Entry Type, Specialist, Head & Rate"]
    
    H --> K["Enter Bedside Clinical Observation Remarks"]
    I --> K
    J --> K
    
    K --> L["Click 'Save Doctor Visit / Procedure'"]
    L --> M["POST to /api/dr-visits-procedures/"]
    M --> N["Appends DVP-XXXXXX to dr_visits_procedures.json"]
    
    N --> O["Top Badge 'Total Visits/Proc Charges' Updates Immediately"]
    O --> P["New Record Appears at Top of History Table"]
    P --> Q["Charges Auto-Link into Final /inpatient-bill"]
    Q --> R(["Ward Shift Completed"])
```

---

## 7. Inpatient Billing, Deposits, Part Payments & Settlement Flow

```mermaid
flowchart TD
    A(["Patient Hospitalization Concludes"]) --> B["Open /inpatient-bill<br/>(Indoor Option Card 6)"]
    B --> C["Select Active Inpatient Admission"]
    
    C --> D["Billing Engine Aggregates Line Items:<br/>- Bed Days x Room Rate (beds.json)<br/>- Doctor Rounds & Visits (dr_visits_procedures.json)<br/>- Bedside Procedures (dr_visits_procedures.json)<br/>- OT & Surgeon Fees (ot_entries.json)<br/>- Lab Diagnostics (investigations.json)"]
    
    D --> E["Compute Gross Bill Amount"]
    E --> F["Engine Queries deposits.json for Admission ID"]
    F --> G["Deduct Total Advance Deposits Paid: (Less Deposits)"]
    
    G --> H{"Is Discount Authorized?"}
    H -->|"Yes"| I["Enter Discount Amount + Mandatory Discount Remarks"]
    H -->|"No"| J["Compute Net Payable Balance"]
    I --> J
    
    J --> K["Click 'Save & Finalize Inpatient Bill'"]
    K --> L["Invoice BILL-XXXXXX Saved to bills.json"]
    
    L --> M{"Payment Settlement Method"}
    M -->|"Full Single Payment"| N["Open /inpatient-receipt<br/>Click 'Paid in Full' -> Issue REC-XXXXXX"]
    M -->|"Installment Payments"| O["Open /part-payment<br/>Log First Installment -> Update Ledger"]
    M -->|"TPA Mediclaim"| P["Record TPA Claim Authorization Approval No"]
    
    N --> Q["Issue Stamped Billing Clearance Gate Pass"]
    O --> Q
    P --> Q
    Q --> R(["Patient Discharged from Billing Desk"])
```

---

## 8. Diagnostic & Pathology Investigation Flow

```mermaid
flowchart TD
    A(["Doctor Orders Diagnostic Tests"]) --> B["Order Dispatched to /investigation-ordered"]
    B --> C["Laboratory Technician Filters by Department"]
    C --> D["Locates Patient Order (Status: 'Pending')"]
    
    D --> E["Phlebotomist Collects Blood / Specimen"]
    E --> F["Status Changes to 'Sample Collected' (Timestamped)"]
    
    F --> G["Specimen Analyzed on Clinical Analyzer"]
    G --> H["Technician Enters Quantitative Numerical Results"]
    
    H --> I{"Are Parameters Within Normal Range?"}
    I -->|"Yes (Normal)"| J["System Marks Values Normal"]
    I -->|"No (Abnormal)"| K["System Flags Values in Red / Critical"]
    
    J --> L["Pathologist Adds Interpretative Remarks"]
    K --> L
    
    L --> M["Click 'Save & Complete Report'"]
    M --> N["Status Transitions to 'Completed' in investigations.json"]
    N --> O["Report Auto-Attaches to /patient-past-info"]
    O --> P["Click 'Print Lab Report' -> A4 Vector PDF"]
    P --> Q(["Treating Physician Reviews Results"])
```

---

## 9. Inpatient Clinical Discharge & Bed Release Flow

```mermaid
flowchart TD
    A(["Consultant Declares Patient Medically Stable"]) --> B["Open /discharge-card<br/>(Indoor Option Card 16)"]
    B --> C["Auto-Load Patient Context (admId)"]
    
    C --> D["Document Final Diagnosis & Clinical Summary"]
    D --> E["Select Condition: Cured / Improved / Stable / DAMA"]
    E --> F["Prescribe Take-Home Discharge Medicines"]
    F --> G["Select Discharge Advice from /advice-master"]
    G --> H["Set Follow-Up Date & Emergency Warning Signs"]
    
    H --> I["Click 'Save Discharge Card' -> DIS-XXXXXX Created"]
    I --> J["Print Official Multi-page Discharge Card PDF"]
    
    J --> K["Patient File Transferred to Inpatient Billing Desk"]
    K --> L["Generate Final Invoice on /inpatient-bill"]
    L --> M["Settle Balance & Issue Receipt on /inpatient-receipt"]
    
    M --> N["Discharge Clearance Confirmed in System"]
    N --> O["Admission Status Updated to 'Discharged' in admissions.json"]
    O --> P["Inpatient Bed in beds.json Resets:<br/>status='Available', is_occupied=false"]
    P --> Q["Bed Turns Green on /room-status Live Board"]
    Q --> R(["Patient Departs Hospital with Discharge Folder"])
```

---

## 10. Master Data Configuration & Dependency Hierarchy Flow

```mermaid
flowchart TD
    subgraph Level_1 ["Level 1: Core Institutional Masters"]
        L1A["Department Master<br/>(/department-master)"]
        L1B["Room Type Master<br/>(/room-type-master)"]
        L1C["Operation Group Master<br/>(/operation-group-master)"]
    end
    
    subgraph Level_2 ["Level 2: Dependent Facilities & Providers"]
        L1A --> L2A["Doctor Master<br/>(/doctor-master)"]
        L1B --> L2B["Bed Master<br/>(/bed-master)"]
        L1A --> L2C["OPD Charges Profile<br/>(/opd-charges-profile)"]
    end
    
    subgraph Level_3 ["Level 3: Clinical Tariffs & Templates"]
        L3A["Medicine Master<br/>(/medicine-master)"] --> L3B["Standard Prescription Master<br/>(/standard-prescription-master)"]
        L2B --> L3C["Visiting Type Master<br/>(/visiting-type-master)"]
        L3D["Visit Procedure Header Master<br/>(/visit-procedure-header-master)"]
        L3E["Advice Master<br/>(/advice-master)"]
        L3F["OPD Charges Master<br/>(/opd-charges-master)"]
    end
    
    subgraph Level_4 ["Level 4: Transactional Clinical Modules"]
        L2A --> T1["Patient Registration (/patient-registration)"]
        L2B --> T2["Indoor Admission (/indoor-register)"]
        L3D --> T3["Doctor Rounds (/dr-visit-procedure)"]
        L1C --> T4["Operation Theatre (/ot-entry)"]
        L3E --> T5["Discharge Card (/discharge-card)"]
        L3F --> T6["Hospital Billing (/billing & /inpatient-bill)"]
    end
```
