# MIXU INFOSYSTEM — IPD WORKFLOW DIAGRAMS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `IPD-FLOW-05`  
**Status:** Complete Forensic Specification  

---

## 1. COMPLETE INPATIENT CARE LIFECYCLE

The Inpatient Department (IPD) manages admitted patients from room/bed selection through multi-day clinical care, interim payments, final billing reconciliation, and discharge.

```mermaid
flowchart TD
    subgraph PHASE_1["PHASE 1: INPATIENT ADMISSION & BED ASSIGNMENT"]
        direction TB
        A1["Admission Decision (Emergency / OPD Referral)"] --> A2["Open Indoor Option (/indoor-option)"]
        A2 --> A3["Select Patient by UHID"]
        A3 --> A4["Select Ward & Room Type (/room-type-master)"]
        A4 --> A5["Select Vacant Bed from /bed-master"]
        A5 --> A6["Set Admitting Doctor & Provisional Diagnosis"]
        A6 --> A7["Record Initial Admission Deposit (/deposit-entry)"]
        A7 --> A8["Submit Admission: Bed status -> 'Occupied'"]
    end

    subgraph PHASE_2["PHASE 2: INPATIENT WARD ACTIVITIES"]
        direction TB
        B1["Daily Inpatient Stay"]
        B1 --> B2["Daily Consultant Rounds (/dr-visit-procedure)"]
        B1 --> B3["Bedside Procedures & Dressings (/dr-visit-procedure)"]
        B1 --> B4["Surgical Operations & Theater Time (/ot-entry)"]
        B1 --> B5["Clinical Investigations & Lab Orders (/investigation-ordered)"]
        B1 --> B6["Interim Advance Deposit Collections (/deposit-entry)"]
        B1 --> B7["Review Inpatient Ledger & Charges in /indoor-summary"]
    end

    subgraph PHASE_3["PHASE 3: DISCHARGE & FINANCIAL SETTLEMENT"]
        direction TB
        C1["Consultant authorizes Discharge"] --> C2["Fill Discharge Card (/discharge-card)"]
        C2 --> C3["Open Inpatient Bill (/inpatient-bill)"]
        C3 --> C4["Calculate Total Bed Charges: Days * Bed Daily Rate"]
        C4 --> C5["Sum All Dr. Visits, OT Surgeries & Procedures"]
        C5 --> C6["Deduct Total Deposits from /deposit-entry"]
        C6 --> C7["Collect Net Balance & Issue Receipt (/inpatient-receipt)"]
        C7 --> C8["Mark Admission 'Discharged' & Release Bed in /bed-master"]
    end

    PHASE_1 --> PHASE_2
    PHASE_2 --> PHASE_3
```

---

## 2. BED ALLOCATION & OCCUPANCY STATE MACHINE

Hospital beds transition through four documented statuses in [`backend/patients/repositories.py`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/repositories.py) and [`hospitalApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/hospitalApi.ts):

```mermaid
stateDiagram-v2
    [*] --> Vacant: Bed configured in BedMaster
    Vacant --> Occupied: Patient Admitted in IndoorOption (bedApi.allocateBed)
    
    Occupied --> Occupied: Inpatient stay / Daily rounds
    
    Occupied --> Cleaning: Patient Discharged (bedApi.releaseBed)
    Cleaning --> Maintenance: Biomedical / Infrastructure Repair
    Maintenance --> Vacant: Repaired & Sanitized
    Cleaning --> Vacant: Sanitized & Inspected by Housekeeping
    
    Vacant --> [*]: Bed decommissioned
```

---

## 3. INPATIENT FINANCIAL RECONCILIATION DATA FLOW

The following diagram illustrates how diverse revenue streams converge into the unified final bill:

```mermaid
flowchart LR
    BED_CHG["Bed Charges<br/>(Daily Rate * Days Stayed)<br/>from beds.json & room_types.json"] --> INP_BILL["Unified Inpatient Bill<br/>(/inpatient-bill)"]
    DR_VISITS["Doctor Rounds & Visits<br/>from dr_visits_procedures.json"] --> INP_BILL
    PROC_CHG["Bedside Procedures<br/>from dr_visits_procedures.json"] --> INP_BILL
    OT_CHG["Surgery & OT Charges<br/>from ot_entries.json"] --> INP_BILL
    MED_CHG["Inpatient Pharmacy<br/>from medicines.json"] --> INP_BILL
    
    INP_BILL --> GROSS_TOTAL["Compute Gross Total Amount"]
    
    DEPOSITS["Total Advance Deposits<br/>from deposits.json"] --> DEDUCT["Deduction Engine"]
    GROSS_TOTAL --> DEDUCT
    
    DEDUCT --> NET_DUE["Net Balance Due / Refund"]
    NET_DUE --> CASH_DESK["Cashier Payment & Clearance"]
    CASH_DESK --> SETTLED_DOC["Settled Bill & Gate Pass Issued"]
```

