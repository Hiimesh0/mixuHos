# 23 — Complete Target Hospital Workflow for MixuHos

```mermaid
flowchart TD
    REG["1. Patient Registration (UHID)"] --> OPD_OR_ER{"OPD or Emergency?"}
    OPD_OR_ER -- "OPD" --> APPT["2. Appointment & TV Token Queue"]
    OPD_OR_ER -- "ER" --> TRIAGE["2b. ER Triage & Stabilization"]
    APPT --> DOC["3. Doctor Consultation & Patient 360"]
    TRIAGE --> DOC
    DOC --> RX["4a. Prescription Order"] --> PHM["Pharmacy Queue (FEFO Batch Dispense)"]
    DOC --> LAB_ORD["4b. Lab Order"] --> SAMP["Sample Collection"] --> RES["Structured Result & Verification"]
    DOC --> ADM_DEC{"Admit to IPD?"}
    ADM_DEC -- "No" --> OPD_BILL["5a. OPD Billing & Receipt"]
    ADM_DEC -- "Yes" --> IPD["5b. Atomic Admission + Bed Allocation"]
    IPD --> WARD["Nursing Vitals / MAR / Dr Visits / OT / Bed Transfers"]
    WARD --> IPD_BILL["6. Consolidated IPD Final Bill & Clearance"]
    IPD_BILL --> DISCH["7. Discharge Summary & Bed Release"]
    OPD_BILL & PHM & IPD_BILL --> ACC["8. Accounts Ledger, Closing & PDF/Excel/CSV"]
```
