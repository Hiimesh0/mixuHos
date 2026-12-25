# MIXU INFOSYSTEM — OPD WORKFLOW DIAGRAMS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `OPD-FLOW-04`  
**Status:** Complete Forensic Specification  

---

## 1. OPD SYSTEM WORKFLOW OVERVIEW

The Outpatient Department (OPD) module coordinates the arrival, registration, medical examination, specialized testing, prescription dispensing, and invoicing for non-admitted patients.

```mermaid
flowchart TD
    subgraph STAGE_1["STAGE 1: PATIENT ARRIVAL & REGISTRATION"]
        direction TB
        A1["Patient Arrives at OPD Desk"] --> A2["Receptionist Opens /patient-registration"]
        A2 --> A3["Check if New or Existing Patient"]
        A3 -- "New" --> A4["Register Demographic & Generate UHID"]
        A3 -- "Existing" --> A5["Search by UHID/Name in /patient-registration-list"]
        A4 & A5 --> A6["Select OPD Category & Assign Consulting Doctor"]
        A6 --> A7["Print Registration Sticker & Token Slip"]
    end

    subgraph STAGE_2["STAGE 2: CLINICAL CONSULTATION"]
        direction TB
        B1["Patient enters Consulting Room"] --> B2["Doctor opens /patient-history?uhid=XXXX"]
        B2 --> B3["Record Vitals: BP, Pulse, Weight, SpO2, Temp"]
        B3 --> B4["Record Symptoms & Chief Complaints"]
        B4 --> B5["Clinical Diagnosis & Examination Notes"]
        B5 --> B6["Select Rx Medicines from Medicine Master"]
        B6 --> B7["Select Standard Advice from Advice Master"]
        B7 --> B8["Order Lab / Imaging / Echo Tests if needed"]
        B8 --> B9["Print A4 Formal Prescription"]
    end

    subgraph STAGE_3["STAGE 3: OPD BILLING & SETTLEMENT"]
        direction TB
        C1["Patient presents Prescription at Cash Counter"] --> C2["Cashier opens /billing with UHID"]
        C2 --> C3["Load Pre-configured OPD Charge Profile (e.g. General Consultation)"]
        C3 --> C4["Add Test Charges (e.g. CBC, ECG, X-Ray)"]
        C4 --> C5["Calculate Subtotal, Discount, & Net Payable"]
        C5 --> C6["Record Payment Mode (Cash / Card / UPI)"]
        C6 --> C7["Click 'Save & Print Bill'"]
        C7 --> C8["Generate Formatted Invoice Receipt"]
    end

    STAGE_1 --> STAGE_2
    STAGE_2 --> STAGE_3
```

---

## 2. OPD CHARGE PROFILE & BILLING STATE MACHINE

This state diagram illustrates how OPD charge items transition from master data templates into billed and settled invoice line items:

```mermaid
stateDiagram-v2
    [*] --> MasterConfig: Admin configures in OPDChargesMaster
    MasterConfig --> ProfileGroup: Bundled into OPDChargesProfile (e.g., Executive Health Check)
    
    ProfileGroup --> DraftItem: Added to Patient OPD Bill (/billing)
    DraftItem --> ModifiedItem: Staff adjusts Rate or Quantity
    DraftItem --> ActiveItem: Rate accepted
    ModifiedItem --> ActiveItem
    
    ActiveItem --> Invoiced: Cashier clicks "Save Bill"
    Invoiced --> Paid: Payment received & verified
    Invoiced --> Partial: Part payment accepted (/part-payment)
    Partial --> Paid: Balance cleared
    Paid --> [*]: Final Receipt Printed
```

---

## 3. CLINICAL CONSULTATION SEQUENCE DIAGRAM

```mermaid
sequenceDiagram
    autonumber
    actor Doc as Consulting Doctor
    participant UI as PatientHistory.tsx
    participant Mast as masterApi.ts
    participant Clin as clinicalApi.ts
    participant Print as Prescription Generator
    participant Storage as JSON Files

    Doc->>UI: Selects Patient (UHID-1001)
    UI->>Clin: getVisits({uhid: 'UHID-1001'})
    Clin->>Storage: Read patient_visits.json
    Storage-->>UI: Returns past 3 visits
    
    Doc->>UI: Types in Chief Complaint & Diagnosis
    Doc->>UI: Searches Medicine "Paracetamol 650"
    UI->>Mast: getMedicines({search: 'Paracetamol'})
    Mast-->>UI: Returns Brand, Generic, Dosage, Frequency
    Doc->>UI: Adds to Prescription Table (1-0-1, 5 Days)

    Doc->>UI: Clicks "Save Consultation"
    UI->>Clin: createVisit(payload)
    Clin->>Storage: Appends visit to patient_visits.json
    
    Doc->>UI: Clicks "Print Prescription"
    UI->>Print: Generates Clean Printable View (Letterhead + Rx)
    Print-->>Doc: Browser Print Dialog Activated
```

