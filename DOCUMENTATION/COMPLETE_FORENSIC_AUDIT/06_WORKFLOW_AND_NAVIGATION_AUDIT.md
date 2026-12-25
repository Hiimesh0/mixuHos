# FORENSIC AUDIT REPORT 06: WORKFLOW AND NAVIGATION AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: End-to-End Tracing of Clinical, Administrative, Billing, and Inpatient Patient Lifecycles  

---

## 1. Master Patient Lifecycle & State Flow

In an enterprise hospital environment, patient data flows along discrete clinical and financial pathways. The diagram below illustrates the actual implementation flow mapped against audit findings:

```
[ New Patient Enters Hospital ]
              │
              ▼
    /patient-registration ──(Save)──> Written to backend/data/patients.json
              │
              ├───> [OPD Pathway]
              │          │
              │          ├───> /billing (OPD Bill Generator) ──> Written to bills.json
              │          │
              │          ├───> /investigation-ordered ──> Written to investigations.json
              │          │
              │          └───> /clinical-notes-template (Encounter Notes) ──> patient_visits.json
              │                (BUG: Sidebar 'Patient History' links to registration table, not notes!)
              │
              └───> [IPD Inpatient Pathway]
                         │
                         ▼
                  /indoor-register (Admission & Bed Assignment)
                         │ ──> Written to admissions.json
                         │ ──> Updates beds.json (is_occupied = True)
                         │
                         ├───> /dr-visit-procedure ──> dr_visits_procedures.json
                         │
                         ├───> /ot-entry (Surgery Log) ──> ot_entries.json
                         │
                         ├───> /deposit-entry & /part-payment ──> deposits.json
                         │
                         ├───> /inpatient-bill (Final IPD Settlement)
                         │     (BUG: Fails with TypeError, silent false-positive)
                         │
                         └───> /discharge-card (Clinical Discharge)
                               │ ──> Written to discharges.json
                               └───> Updates beds.json (is_occupied = False)
```

---

## 2. End-to-End Workflow Tracing Results

### Workflow 1: OPD Registration to Consultation & Billing
- **Trace**:
  1. Operator registers patient at `/patient-registration`. Generates `UHID-1058`.
  2. Operator prints sticker barcode.
  3. Patient proceeds to consultation. Doctor enters symptoms and prescriptions.
  4. Operator navigates to `/billing`. Enters `UHID-1058`. Patient details auto-populate.
  5. Operator adds consultation fee + CBC test, applies fixed Rs. 100 discount, and prints bill.
- **Workflow Audit Result**: **PASSED**. Data successfully reaches `patients.json` and `bills.json`.

---

### Workflow 2: Inpatient Admission to Bed Management
- **Trace**:
  1. Patient admitted at `/indoor-register`. Bed `GEN-01` assigned.
  2. `admissions.json` creates admission `ADM-000001` with `IPD2627/1001`.
  3. Operator checks `/room-status`. Bed `GEN-01` renders red (Occupied).
  4. Operator checks `/room-charges`. Daily rate for General ward is calculated.
- **Workflow Audit Result**: **PASSED** (with data-sync caveat: Bed `SEMI-101` in `beds.json` is marked Vacant while admission `ADM-000003` is active).

---

### Workflow 3: Inpatient Clinical Care (Visits, OT, Lab)
- **Trace**:
  1. Attending physician conducts rounds. Doctor logs notes and bedside charge at `/dr-visit-procedure`.
  2. Patient undergoes laparoscopic cholecystectomy. Surgical log recorded at `/ot-entry`.
  3. Doctor orders cardiac evaluation. Echo report recorded and finalized at `/echo-report`.
- **Workflow Audit Result**: **PASSED**. Each module successfully reads active admission details and appends records with proper patient foreign keys.

---

### Workflow 4: Financial Settlement & Discharge (Critical Failure Point)
- **Trace**:
  1. Patient is prepared for discharge. Operator opens `/inpatient-bill`.
  2. System aggregates bed charges, doctor visits, and surgical fees.
  3. Advance deposits from `deposits.json` are deducted.
  4. Operator clicks **"Save Bill"**.
  5. **FAILURE OCCURS**: `patientApi.createBill()` throws runtime `TypeError`. The exception is silenced by a catch block. **No bill is created**.
  6. Operator proceeds to `/discharge-card` and finalizes discharge.
  7. Bed is released in `beds.json` and patient status changes to `'Discharged'` in `admissions.json`.
- **Workflow Audit Result**: **BROKEN (P0)**. Discharge proceeds without a validly recorded financial settlement bill.

---

## 3. Detailed Navigation Disconnects & Routing Traps

| Source Page | Trigger / Action Element | Intended Route | Executed Route | Trapping Behavior |
|:---|:---|:---|:---|:---|
| Primary Sidebar | *"Patient History"* Nav Item | `/clinical-notes-template` (Encounter Notes) | `/patient-history` | Renders `PatientRegistrationList.tsx` (table of registered patients). User cannot view or write clinical notes from this link. |
| `InpatientBill` | Top Left *"Return to Chart"* Button | `/indoor-summary` | `/indoor-summary-chart` | Route does not exist. React Router triggers wildcard route `*`, redirecting user to `/patient-registration`. |
| `InpatientReceipt` | Header *"Back to Summary"* Button | `/indoor-summary` | `/indoor-summary-chart` | Route does not exist. Wildcard redirection to `/patient-registration`. |
| `IndoorSummaryChart`| Row Actions Menu -> *"Deposit Entry"* | `/deposit-entry` | `/deposit` | Route does not exist. Wildcard redirection to `/patient-registration`. |
| `IntercommDisplay` | Toolbar *"Exit to Directory"* Button | `/contact-list` | `/contacts` | Route does not exist. Wildcard redirection to `/patient-registration`. |
| `IndoorOption` | All 20 Menu Cards | Appropriate module routes | None (no handler) | Nothing happens. The page acts as a dead-end UI wall. |

