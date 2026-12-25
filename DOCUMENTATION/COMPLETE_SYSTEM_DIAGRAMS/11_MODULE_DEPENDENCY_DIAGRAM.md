# MIXU INFOSYSTEM — MODULE DEPENDENCY DIAGRAM

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `MOD-DEP-11`  
**Status:** Complete Forensic Dependency Mapping  

---

## 1. CROSS-MODULE DEPENDENCY GRAPH

The hospital management system operates as an interconnected ecosystem where master data registries feed clinical transactions, and clinical transactions culminate in billing and discharge documents.

```mermaid
flowchart TD
    subgraph FOUNDATION["1. Master Registries (Upstream Feeder Modules)"]
        direction TB
        M_DOC["Doctor Master (/doctor-master)<br/>(Provides Doctor Registry & Fees)"]
        M_MED["Medicine Master (/medicine-master)<br/>(Provides Drug Formulations & Stock)"]
        M_BED["Bed Master (/bed-master)<br/>(Provides Bed Inventory & Status)"]
        M_ROOM["Room Type Master (/room-type-master)<br/>(Provides Room Classes & Daily Rates)"]
        M_OPD["OPD Charges Master & Profile<br/>(Provides Standard Billable Heads)"]
        M_HDR["Visit Procedure Header Master<br/>(Standardizes Clinical Service Heads)"]
        M_TMPL["Report Template Master<br/>(Provides Standard Diagnostic Texts)"]
        M_DEPT["Department Master<br/>(Provides Clinical Cost Centers)"]
    end

    subgraph DEMOGRAPHICS["2. Core Demographic Hub"]
        P_REG["Patient Registration (/patient-registration)<br/>(Generates Master UHID & Demographic Record)"]
    end

    subgraph CLINICAL["3. Clinical & Inpatient Operational Layer"]
        direction TB
        P_HIST["Patient Clinical History (/patient-history)"]
        P_ADM["Indoor Admission (/indoor-option)"]
        P_DVP["Dr. Visit & Procedure (/dr-visit-procedure)"]
        P_OT["Operation Theater (/ot-entry)"]
        P_INV["Investigation Ordered (/investigation-ordered)"]
        P_ECHO["Echo Cardiology Report (/echo-report)"]
        P_DEP["Deposit Entry (/deposit-entry)"]
    end

    subgraph SETTLEMENT["4. Financial & Discharge Culmination (Downstream Consumers)"]
        direction TB
        F_BILL["OPD & IPD Billing Desk (/billing, /inpatient-bill)"]
        F_DISCH["Discharge Card (/discharge-card)"]
        F_REC["Inpatient Receipt (/inpatient-receipt)"]
        F_PRINT["Physical Document Generation (PDFs, Thermal, A4)"]
    end

    %% Demographic Dependencies
    P_REG --> P_HIST
    P_REG --> P_ADM
    P_REG --> F_BILL
    P_REG --> P_INV
    P_REG --> P_ECHO

    %% Master Dependencies
    M_DOC --> P_HIST
    M_DOC --> P_DVP
    M_DOC --> P_ADM
    M_DOC --> P_OT
    M_DOC --> P_ECHO

    M_MED --> P_HIST
    M_ROOM --> M_BED
    M_BED --> P_ADM
    M_HDR --> P_DVP
    M_OPD --> F_BILL
    M_TMPL --> P_HIST
    M_DEPT --> M_DOC

    %% Clinical to Settlement Dependencies
    P_ADM --> P_DVP
    P_ADM --> P_OT
    P_ADM --> P_DEP
    P_ADM --> F_DISCH
    P_ADM --> F_BILL

    P_DVP --> F_BILL
    P_OT --> F_BILL
    P_DEP --> F_BILL
    P_DEP --> F_REC

    F_BILL --> F_PRINT
    F_DISCH --> F_PRINT
    P_ECHO --> F_PRINT
    P_HIST --> F_PRINT
```

---

## 2. CRITICAL PATH & BOTTLENECK ANALYSIS

| Upstream Master Module | Downstream Dependent Modules | Impact If Upstream Is Missing / Empty | Mitigation Implemented |
|:---|:---|:---|:---|
| **Patient Registration** | All Clinical & Billing modules | Cannot create admissions, bills, visits, or echo reports without an assigned UHID. | Built-in sample seed of 58 patients ensures uninterrupted testing. |
| **Doctor Master** | `DrVisitProcedure`, `PatientHistory`, `IndoorOption`, `OtEntry` | Consultant dropdowns become empty; cannot attribute clinical rounds or assign admitting physicians. | **Fallbacks implemented in `DrVisitProcedure.tsx`**; standard doctors pre-seeded in `doctors.json`. |
| **Bed Master & Room Types**| `IndoorOption`, `IndoorSummaryChart`, `InpatientBill` | Cannot admit patients; cannot compute daily bed stay charges. | 24 beds pre-configured across General, Semi-Private, Deluxe, and ICU wards. |
| **OPD Charges Master** | `Billing` | Cashier must manually type invoice line items and prices. | 12 standard charges and 5 clinical packages pre-seeded. |
| **Deposit Entry** | `InpatientBill`, `InpatientReceipt` | Final inpatient bill cannot calculate advance deductions, risking overcharging patients. | Ledger deduction engine gracefully defaults missing deposits to Rs. 0.00. |

