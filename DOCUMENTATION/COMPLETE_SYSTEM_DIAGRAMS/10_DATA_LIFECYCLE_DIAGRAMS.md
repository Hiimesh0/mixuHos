# MIXU INFOSYSTEM — DATA LIFECYCLE SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `LIFECYCLE-10`  
**Status:** Complete Forensic Lifecycle Analysis  

---

## 1. DATA LIFECYCLE MATRIX ACROSS CORE ENTITIES

Every primary domain record passes through distinct operational phases:
1. **CREATE**: Genesis of record from UI form with validated data types and sequence IDs.
2. **READ**: Retrieval for rendering in lists, grids, dropdowns, and context bars.
3. **UPDATE**: Mutation of attributes (e.g. status changes, edited remarks, recalculated totals).
4. **DELETE / ARCHIVE**: Hard removal from storage or soft-deletion (`is_active: false`).
5. **DISPLAY**: Presentation on user screens with badge formatting and currency symbols.
6. **PRINT**: Rendering to browser print media, thermal labels, or in-memory vector PDFs.

---

## 2. ENTITY-BY-ENTITY LIFECYCLE FLOWCHARTS

### A. Patient Entity Lifecycle
```mermaid
flowchart LR
    C_PAT["1. CREATE<br/>- Reception Input<br/>- Auto-UHID Generated<br/>- POST /api/patients/<br/>- Write patients.json"]
    R_PAT["2. READ<br/>- GET /api/patients/<br/>- Search by Name/Phone<br/>- Load in PatientList<br/>- Load in IndoorOption"]
    U_PAT["3. UPDATE<br/>- Edit demographic<br/>- Update mobile/address<br/>- PUT /api/patients/id<br/>- Update patients.json"]
    D_PAT["4. ARCHIVE<br/>- Soft-deactivate<br/>- is_active = false<br/>- Retain clinical audit"]
    DIS_PAT["5. DISPLAY<br/>- Patient List row<br/>- Top Context Bar<br/>- Badges: Gender/Age"]
    PR_PAT["6. PRINT<br/>- 24-Barcode Sheet<br/>- Thermal Case Paper<br/>- Prescription Header"]

    C_PAT --> R_PAT --> U_PAT --> DIS_PAT --> PR_PAT
    U_PAT -. "Optional" .-> D_PAT
```

---

### B. Admission & Inpatient Stay Lifecycle
```mermaid
flowchart LR
    C_ADM["1. CREATE<br/>- Select UHID & Bed<br/>- Set status='Admitted'<br/>- POST /api/admissions/<br/>- Allocate Bed"]
    R_ADM["2. READ<br/>- GET /api/admissions/<br/>- Filter by active IPD<br/>- Render Indoor Option<br/>- Render Summary Chart"]
    U_ADM["3. UPDATE<br/>- Daily Rounds added<br/>- Procedures logged<br/>- Bed transfers recorded<br/>- Deposits deducted"]
    D_ADM["4. DISCHARGE<br/>- Set status='Discharged'<br/>- Release Bed to 'Vacant'<br/>- POST /api/discharges/"]
    DIS_ADM["5. DISPLAY<br/>- Bed Matrix Board<br/>- Length of Stay badge<br/>- Total Accrued Ledger"]
    PR_ADM["6. PRINT<br/>- Inpatient Bill A4<br/>- Discharge Summary<br/>- Gate Pass Slip"]

    C_ADM --> R_ADM --> U_ADM --> D_ADM --> DIS_ADM --> PR_ADM
```

---

### C. Inpatient Bill & Payment Lifecycle
```mermaid
flowchart LR
    C_BILL["1. CREATE<br/>- Aggregate Bed Charges<br/>- Pull Dr. Visit amounts<br/>- Pull OT Surgery fees<br/>- Compute Gross Total"]
    R_BILL["2. READ<br/>- Pull Advance Deposits<br/>- Calculate Net Payable<br/>- Review Bill Preview"]
    U_BILL["3. SETTLE<br/>- Collect Cash/UPI<br/>- Record settlement<br/>- POST /api/bills/"]
    DIS_BILL["4. DISPLAY<br/>- Tabulated charges<br/>- Tax breakdown<br/>- Paid / Pending badge"]
    PR_BILL["5. PRINT<br/>- Formal Hospital Bill<br/>- Itemized breakdown<br/>- Cash Receipt RCP-XXX"]

    C_BILL --> R_BILL --> U_BILL --> DIS_BILL --> PR_BILL
```

---

### D. Echo Report Cardiology Study Lifecycle
```mermaid
flowchart LR
    C_ECHO["1. CREATE<br/>- Select Patient<br/>- Enter LVIDd, LVIDs<br/>- Enter Doppler velocities<br/>- Auto-compute EF %"]
    R_ECHO["2. READ<br/>- GET /api/echo-reports/<br/>- Review measurements<br/>- Draft mode active"]
    U_ECHO["3. FINALIZE<br/>- Physician reviews<br/>- Clicks 'Finalize'<br/>- Status = 'Finalized'<br/>- Locked against edit"]
    DIS_ECHO["4. DISPLAY<br/>- Valve status badges<br/>- Color Doppler notes<br/>- Diagnostic impression"]
    PR_ECHO["5. PRINT<br/>- 2-Page Vector PDF<br/>- Medical letterhead<br/>- Doctor signature block"]

    C_ECHO --> R_ECHO --> U_ECHO --> DIS_ECHO --> PR_ECHO
```

