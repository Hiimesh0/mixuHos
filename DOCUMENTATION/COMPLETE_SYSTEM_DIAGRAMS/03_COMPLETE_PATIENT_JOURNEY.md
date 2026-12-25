# MIXU INFOSYSTEM — COMPLETE PATIENT JOURNEY DIAGRAMS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `JOURNEY-03`  
**Status:** Complete Forensic Patient Flow Specification  

---

## 1. JOURNEY A: NEW PATIENT REGISTRATION JOURNEY

This workflow traces a walk-in or new hospital patient who has never registered before.

```mermaid
flowchart TD
    START(["New Patient Arrives at Reception"]) --> OPEN_REG["Receptionist opens Patient Registration (/patient-registration)"]
    OPEN_REG --> SELECT_CAT["Select Category: General, Cash, TPA/Insurance, Staff"]
    SELECT_CAT --> ENTER_DEMO["Enter Demographics: Name, Age, Gender, Mobile, City, Address"]
    ENTER_DEMO --> ENTER_KIN["Enter Relative / Next of Kin details"]
    ENTER_KIN --> AUTO_UHID["System auto-computes sequence UHID (e.g. UHID-1059)"]
    AUTO_UHID --> VALIDATE{"Form Validation"}
    
    VALIDATE -- "Missing Name/Mobile" --> ERR_VAL["Display Warning Banner (Red / Amber Toast)"]
    ERR_VAL --> ENTER_DEMO
    
    VALIDATE -- "Valid Form" --> CLICK_SAVE["Click 'Save Patient' (Ctrl+S / Enter)"]
    CLICK_SAVE --> API_SAVE["patientApi.createPatient(payload)"]
    
    API_SAVE --> PERSIST[("Write to patients.json / LocalStorage")]
    PERSIST --> PRINT_OPT{"Select Print / Output Action"}
    
    PRINT_OPT --> PRINT_STICKER["Generate 24-Barcode Sticker Sheet PDF"]
    PRINT_OPT --> PRINT_CASE["Print Thermal OPD Registration Slip"]
    PRINT_OPT --> NAV_NEXT["Click 'View History' or 'Admit Inpatient'"]
    
    NAV_NEXT --> CLINICAL_ACTION(["Patient Ready for Clinical Consultation"])
```

---

## 2. JOURNEY B: EXISTING PATIENT RE-VISIT JOURNEY

Traces an established patient returning for review, follow-up, or investigation review.

```mermaid
flowchart TD
    RET_ARR(["Existing Patient Arrives"]) --> OPEN_LIST["Receptionist / Staff opens Patient List (/patient-registration-list)"]
    OPEN_LIST --> SEARCH_INPUT["Enter Search Query (Name, UHID, or Mobile)"]
    SEARCH_INPUT --> REALTIME_FILTER["Table dynamically filters 58 existing records"]
    REALTIME_FILTER --> LOCATE_PAT["Identify Exact Patient Record"]
    
    LOCATE_PAT --> ACTION_DECISION{"Choose Operational Path"}
    
    ACTION_DECISION -- "Review Past Consultations" --> CLICK_HIST["Click 'History' Action Button"]
    CLICK_HIST --> NAV_HIST["Navigate to /patient-history?uhid=UHID-XXXX"]
    NAV_HIST --> LOAD_PAST["Load Past Prescriptions, Visits & Investigations"]
    
    ACTION_DECISION -- "Update Changed Address/Phone" --> CLICK_EDIT["Click 'Edit' Action Button"]
    CLICK_EDIT --> NAV_REG["Navigate to /patient-registration?id=PAT-XXXX"]
    NAV_REG --> UPDATE_DATA["Modify Fields & Click 'Update Patient'"]
    
    ACTION_DECISION -- "Immediate OPD Billing" --> CLICK_BILL["Click 'Bill' Action Button"]
    CLICK_BILL --> NAV_BILL["Navigate to /billing?patientId=PAT-XXXX"]
```

---

## 3. JOURNEY C: COMPLETE OPD OUTPATIENT JOURNEY

Traces an outpatient from reception queue to consultation, diagnosis, prescription, charges, and settlement.

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    actor Reception as Reception Desk
    actor Doctor as OPD Consultant
    actor Cashier as Billing Cashier
    participant Reg as Patient Registration
    participant Hist as Patient History
    participant Bill as Billing Desk
    participant API as patientApi / clinicalApi
    participant DB as JSON Storage

    Patient->>Reception: Requests OPD Consultation
    Reception->>Reg: Selects Doctor (e.g. Dr. Nilesh Mahale) & Category
    Reception->>Reg: Generates Case Paper / Registration Fee (Rs. 500)
    Reg->>API: createPatient / createVisit
    API->>DB: Save visit to patient_visits.json
    Reception-->>Patient: Hands OPD Slip with UHID & Token
    
    Patient->>Doctor: Enters Consultation Chamber
    Doctor->>Hist: Opens /patient-history?uhid=UHID-XXXX
    Doctor->>Hist: Enters Chief Complaints, Vitals (BP, Pulse, Temp, SpO2)
    Doctor->>Hist: Selects Medicines from Medicine Master (Dosage, Frequency)
    Doctor->>Hist: Orders Investigations (e.g. CBC, Lipid Profile, 2D Echo)
    Doctor->>Hist: Saves Consultation & Prints A4 Prescription
    Doctor-->>Patient: Hands Prescription & Investigation Slips

    Patient->>Cashier: Submits Slips for Billing
    Cashier->>Bill: Opens /billing with UHID
    Bill->>Bill: Auto-populates Doctor Fee + Ordered Tests
    Cashier->>Bill: Collects Payment (Cash / UPI / Card)
    Bill->>API: createBill(invoiceData)
    API->>DB: Appends record to bills.json
    Cashier-->>Patient: Hands Final Receipt & Next Appointment Date
```

---

## 4. JOURNEY D: COMPLETE IPD INPATIENT JOURNEY

Traces an inpatient from emergency/elective admission, bed allocation, daily visiting rounds, nursing procedures, OT surgery, interim deposits, and clinical care.

```mermaid
flowchart TD
    IPD_START(["Emergency / Elective Admission Decision"]) --> ADM_FORM["Open Indoor Option (/indoor-option)"]
    ADM_FORM --> SELECT_PAT["Select Patient (UHID & Name)"]
    SELECT_PAT --> SELECT_BED["Choose Vacant Bed from Bed Master (/bed-master)"]
    SELECT_BED --> ADM_SAVE["Save Admission: Status = 'Admitted'"]
    ADM_SAVE --> BED_OCCUPY["Bed Status updates: 'Vacant' -> 'Occupied'"]
    
    BED_OCCUPY --> IPD_CARE["Patient Transferred to Assigned Ward / Bed"]
    
    subgraph INPATIENT_ROUTINE["Active Inpatient Stay Workflows"]
        direction TB
        ACT_VISIT["Daily Consultant Rounds (/dr-visit-procedure)"]
        ACT_PROC["Bedside Nursing / Procedures (Catheter, Dressing)"]
        ACT_DEP["Interim Deposit Collections (/deposit-entry)"]
        ACT_OT["Surgical Operation Theater Entry (/ot-entry)"]
        ACT_LAB["Bedside Investigation Sample Collection"]
    end
    
    IPD_CARE --> INPATIENT_ROUTINE
    
    ACT_VISIT --> LEDGER["All charges auto-posted to Inpatient Ledger"]
    ACT_PROC --> LEDGER
    ACT_DEP --> LEDGER
    ACT_OT --> LEDGER
    ACT_LAB --> LEDGER
    
    LEDGER --> CHECK_FIT{"Consultant declares Patient Fit for Discharge?"}
    CHECK_FIT -- "No: Continued Treatment" --> INPATIENT_ROUTINE
    CHECK_FIT -- "Yes: Discharge Ordered" --> JOURNEY_E(["Transition to Discharge Journey E"])
```

---

## 5. JOURNEY E: DISCHARGE AND BED RELEASE JOURNEY

Traces the formal clinical and financial discharge, settling final bills, printing discharge summaries, and releasing beds.

```mermaid
sequenceDiagram
    autonumber
    actor Consultant as Discharging Doctor
    actor Nurse as Ward Nurse
    actor Cashier as Inpatient Cashier
    participant Disch as Discharge Card
    participant Bill as Inpatient Bill
    participant Bed as Bed Master
    participant API as hospitalApi
    participant DB as JSON Storage

    Consultant->>Disch: Opens /discharge-card?admId=ADM-XXXX
    Consultant->>Disch: Enters Final Diagnosis, Condition, Treatment Summary
    Consultant->>Disch: Enters Follow-up Date & Discharge Medications
    Consultant->>API: processDischarge(payload)
    API->>DB: Save to discharges.json & update admissions.json status to 'Discharged'
    Consultant-->>Nurse: Signs Discharge Card Document

    Nurse->>Cashier: Submits file for Final Financial Clearance
    Cashier->>Bill: Opens /inpatient-bill?admId=ADM-XXXX
    Bill->>Bill: Aggregates Bed Days (Daily Rate * Days)
    Bill->>Bill: Aggregates Doctor Visits + OT Surgeries + Nursing Charges
    Bill->>Bill: Subtracts Deposits collected in /deposit-entry
    Bill->>Bill: Computes Net Balance Due
    Cashier->>Bill: Collects Remaining Balance & Saves Settlement
    Bill->>API: Finalizes Bill in bills.json
    Cashier-->>Nurse: Issues Financial Clearance Gate Pass

    Nurse->>Bed: Opens Bed Allocation & Clicks 'Release Bed'
    Bed->>API: bedApi.releaseBed(bedNumber)
    API->>DB: updates beds.json: status = 'Vacant', current_admission_id = null
    Bed-->>Nurse: Bed marked Vacant & Ready for Housekeeping
```

