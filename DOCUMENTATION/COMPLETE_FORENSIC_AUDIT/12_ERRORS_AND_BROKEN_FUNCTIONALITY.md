# FORENSIC AUDIT REPORT 12: ERRORS AND BROKEN FUNCTIONALITY CATALOG

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Comprehensive Forensic Catalog of All Identified P0, P1, P2, and P3 System Defects  

---

## 1. Severity Classification Standards
- **P0 — Critical**: Data loss, unpersisted transactions, misleading false-positive confirmations, or severe data corruption.
- **P1 — High**: Broken major hospital workflows, route traps, inert module screens, or broken primary keys.
- **P2 — Medium**: Volatile in-memory mock storage, UI data discrepancies, or unhandled navigation edge cases.
- **P3 — Low**: Cosmetic alignment, unmasked regex inputs, or minor label formatting.

---

## 2. Exhaustive Defect Catalog

### ISSUE-P0-001: Phantom Save Failure in Inpatient Bill
- **Module**: Inpatient Bill Generator
- **Route**: `/inpatient-bill`
- **Component**: `InpatientBill.tsx` (Lines 200–218)
- **Target Action**: "Save Bill" Button (`handleSaveBill`)
- **Expected Behavior**: When clicking "Save Bill", the IPD invoice record is saved persistently to `backend/data/bills.json` with line items, deposit deductions, and net payable.
- **Actual Behavior**: The function calls `await (patientApi as any).createBill(currentBillRecord)`. `patientApi` does NOT export `createBill`. JavaScript throws a `TypeError: patientApi.createBill is not a function`. The exception is caught by a broad `catch` block which presents a green banner: *"Bill saved locally"*, while **nothing** is saved anywhere!
- **Evidence**: `frontend/src/components/InpatientBill/InpatientBill.tsx:205`
- **Root Cause**: Method signature mismatch; `patientApi` exports `createOrGetPatientBill` and `getAllBills`, but `InpatientBill.tsx` called the non-existent method `createBill`.
- **Related JSON File**: `backend/data/bills.json`
- **Severity**: **P0 — Critical**
- **Impact**: Operators believe IPD bills are saved, leading to unbilled patient discharges and accounting discrepancies.
- **Recommended Solution**: Add `createBill` (or route to `createOrGetPatientBill`) in `patientApi.ts` and ensure it posts to `/api/patients/<id>/bill/` or a dedicated IPD bill endpoint with persistence in `bills.json`.
- **Dependencies**: Backend endpoint `/api/bills/` POST handler.
- **Testing Required**: Create an IPD bill, reload page, verify bill exists in `bills.json` and appears in patient billing ledger.

---

### ISSUE-P1-001: Sidebar "Patient History" Navigation Mismatch
- **Module**: Navigation & Routing / Clinical Encounter Notes
- **Route**: `/patient-history` vs `/clinical-notes-template`
- **Component**: `App.tsx` (Lines 1264–1267) & `PatientRegistrationList.tsx`
- **Target Action**: Clicking "Patient History" in Primary Sidebar
- **Expected Behavior**: Opens clinical consultation notes form (`PatientHistory.tsx`) where doctors record symptoms, diagnoses, and prescriptions.
- **Actual Behavior**: Opens `PatientRegistrationList.tsx` (the table of registered patients). The real clinical encounter form is isolated under route `/clinical-notes-template`.
- **Evidence**: `frontend/src/App.tsx:1264` (`<Route path="/patient-history" element={<PatientRegistrationList />} />`)
- **Root Cause**: Route mapping wires the `/patient-history` path to `PatientRegistrationList` component instead of `PatientHistory` component.
- **Related JSON File**: `backend/data/patient_visits.json`
- **Severity**: **P1 — High**
- **Impact**: Clinicians cannot navigate directly to clinical encounter notes from the primary sidebar.
- **Recommended Solution**: Update `App.tsx` so `/patient-history` renders `<PatientHistory />`, and `/patient-registration-list` renders `<PatientRegistrationList />`.
- **Dependencies**: None (pure routing correction).
- **Testing Required**: Click "Patient History" in sidebar and confirm clinical notes form with vitals and prescriptions renders.

---

### ISSUE-P1-002: Inert UI Shell in Indoor Option
- **Module**: Inpatient Operations / Indoor Option
- **Route**: `/indoor-option`
- **Component**: `IndoorOption.tsx` (Lines 22–32 and 34–140)
- **Target Action**: Clicking any of the 20 `ActionCard` buttons
- **Expected Behavior**: Each action card navigates to its corresponding hospital module (e.g. "Indoor Register" -> `/indoor-register`, "Dr. Visit" -> `/dr-visit-procedure`).
- **Actual Behavior**: The cards are inert `<button className={styles.actionCard}>` shells without `onClick` handlers or router links. Clicking does nothing. Header shows hardcoded `--`.
- **Evidence**: `frontend/src/components/IndoorOption/IndoorOption.tsx:23`
- **Root Cause**: Mock UI component created during initial wireframing was never wired to React Router.
- **Related JSON File**: None (pure frontend navigation).
- **Severity**: **P1 — High**
- **Impact**: Inpatient ward nurses cannot use the Indoor Option quick-action dashboard.
- **Recommended Solution**: Pass `to: string` or `onClick: () => void` to `ActionCard`, parse URL query params (`?id=` or `?ipd=`) to populate the patient header, and route cards to their respective components.
- **Dependencies**: None.
- **Testing Required**: Open `/indoor-option?id=UHID-1023`, verify patient header renders, click each of the 20 cards and confirm navigation.

---

### ISSUE-P1-003: Mismatched Route Traps Causing Redirections
- **Module**: Inpatient Chart, Bills, Receipts & Intercom
- **Routes**: `/deposit`, `/indoor-summary-chart`, `/contacts`
- **Components**:
  1. `IndoorSummaryChart.tsx` (Line 320) -> calls `navigate('/deposit')`
  2. `InpatientBill.tsx` (Line 512) -> calls `navigate('/indoor-summary-chart')`
  3. `InpatientReceipt.tsx` (Line 354) -> calls `navigate('/indoor-summary-chart')`
  4. `IntercommDisplay.tsx` (Line 180) -> calls `navigate('/contacts')`
- **Expected Behavior**: Seamless navigation to `/deposit-entry`, `/indoor-summary`, and `/contact-list`.
- **Actual Behavior**: None of these target paths exist in `App.tsx`. React Router falls through to the wildcard `*` route, redirecting the user unexpectedly to `/patient-registration`.
- **Evidence**: `frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx:320`, etc.
- **Root Cause**: Component authors used conversational route names rather than exact registered paths.
- **Severity**: **P1 — High**
- **Impact**: Jarring workflow disruptions where users are booted out of inpatient workflows back to registration.
- **Recommended Solution**: Normalize all `navigate()` calls to match registered `App.tsx` routes, or register route aliases in `App.tsx`.
- **Dependencies**: None.
- **Testing Required**: Click each back/return button and confirm navigation to the correct module.

---

### ISSUE-P1-004: Denormalized Doctor Strings Across Clinical Records
- **Module**: Doctor Master, Admissions, Dr Visits, OT, Discharges
- **Routes**: Multiple
- **Components**: `admissions.json`, `dr_visits_procedures.json`, `ot_entries.json`, `patient_visits.json`
- **Expected Behavior**: Clinical records store foreign key `doctor_id: "DR-101"` referencing `doctors.json`.
- **Actual Behavior**: Records store uppercase text strings (e.g. `"doctor_name": "Dr. NILESH MAHALE"`). No `doctor_id` column exists in `dr_visits_procedures.json` or `patient_visits.json`.
- **Evidence**: `backend/data/dr_visits_procedures.json` (0 of 22 records contain `doctor_id`).
- **Root Cause**: Early schema design omitted normalized foreign keys.
- **Related JSON File**: `backend/data/doctors.json`, `dr_visits_procedures.json`
- **Severity**: **P1 — High**
- **Impact**: High risk of broken joins and report inaccuracies when migrating to MySQL.
- **Recommended Solution**: Backfill `doctor_id` into all clinical records based on doctor name lookup and enforce `doctor_id` in API payloads.
- **Dependencies**: Coordinate across backend serializers and frontend forms.
- **Testing Required**: Update doctor details, verify historical clinical records maintain proper linkage.

---

### ISSUE-P2-001: Volatile In-Memory Storage in Master Modules
- **Module**: OPD Charges Master, OPD Profile, Visit Header Master
- **Routes**: `/opd-charges-master`, `/opd-charges-profile`, `/visit-procedure-header-master`
- **Components**: `OPDChargesMaster.tsx`, `OPDChargesProfile.tsx`, `VisitProcedureHeaderMaster.tsx`
- **Expected Behavior**: Master charges and profiles persist to backend JSON files.
- **Actual Behavior**: Changes are stored in React component state only. Reloading the page resets data to initial static constants.
- **Evidence**: Component source codes import no API functions and have no `fetch()` calls.
- **Related JSON File**: `backend/data/charge_master.json` (requires schema extension).
- **Severity**: **P2 — Medium**
- **Impact**: Hospital administrators cannot configure customized OPD charge tariffs persistently.
- **Recommended Solution**: Create dedicated REST endpoints and JSON stores for these 3 masters.
- **Dependencies**: Backend endpoints and services.
- **Testing Required**: Add a new OPD charge, reload page, verify charge remains.

---

### ISSUE-P2-002: Bed Occupancy Desynchronization for SEMI-101
- **Module**: Bed Management & Inpatient Admissions
- **Routes**: `/bed-master`, `/room-status`, `/indoor-register`
- **Components**: `beds.json` & `admissions.json`
- **Expected Behavior**: Bed `SEMI-101` is marked `is_occupied: true` with `current_admission_id: "ADM-000003"`.
- **Actual Behavior**: `beds.json` marks `SEMI-101` as `status: "Vacant"` despite patient `AutoTimer` (`UHID-1021`) holding an active admission in this bed.
- **Evidence**: `backend/data/beds.json` Bed `BED-0009`.
- **Related Record ID**: `ADM-000003` / `BED-0009`
- **Severity**: **P2 — Medium**
- **Impact**: Permitting double-booking of bed `SEMI-101`.
- **Recommended Solution**: Run a reconciliation routine on startup: synchronize bed occupancy state with active records in `admissions.json`.
- **Dependencies**: `admissionApi` bed status handler.
- **Testing Required**: Verify bed `SEMI-101` displays as occupied in `/room-status`.

---

### ISSUE-P2-003: String-Formatted Quantitative Dimensions in Echo Reports
- **Module**: Echo Report Master
- **Route**: `/echo-report`
- **Component**: `EchoReport.tsx` & `echo_reports.json`
- **Expected Behavior**: Quantitative cardiac measurements (e.g. `lvef`, `septum`, `pWall`, `lvidd`, `lvids`) are stored as numeric floats for statistical querying.
- **Actual Behavior**: Stored as strings with unit suffixes (e.g. `"55 %"`, `"10"`, `"44"`).
- **Evidence**: `backend/data/echo_reports.json`
- **Severity**: **P2 — Medium**
- **Impact**: Prevents SQL mathematical aggregations (`AVG(lvef)`) in MySQL.
- **Recommended Solution**: Store raw numeric values in distinct fields (e.g. `lvef_percent: 55.0`), formatting with units only during display/print.
- **Dependencies**: Frontend display formatters.
- **Testing Required**: Create echo report with numeric fields, verify print renders with proper units.

---

### ISSUE-P3-001: Inert Decorative OTP Button in Billing
- **Module**: OPD Billing
- **Route**: `/billing`
- **Component**: `Billing.tsx` (Lines 480–488)
- **Target Action**: "Delete Multiple Test By OTP Before Amount Received" Button
- **Actual Behavior**: Rendered with `cursor: default` and no `onClick` handler.
- **Severity**: **P3 — Low**
- **Recommended Solution**: Wire the button to an OTP authentication modal or remove the element if obsolete.

---

### ISSUE-P3-002: Title Redundancy in Doctor Selectors
- **Module**: Doctor Master, Billing, Visits
- **Actual Behavior**: Dropdowns occasionally render `"Dr. Dr. Nilesh Mahale"`.
- **Severity**: **P3 — Low**
- **Recommended Solution**: Normalize doctor display formatting with a helper `formatDoctorName(title, name)`.

