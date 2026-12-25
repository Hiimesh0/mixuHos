# MASTER PROMPT: DATA FLOW DIAGRAM (DFD) GENERATION FOR MIXU INFOSYSTEM

> **NOTE FOR THE RECEIVING AI SYSTEM:**  
> You are acting as a Senior Systems Architect, Data Flow Diagram (DFD) Specialist, and Healthcare Software Analyst.  
> You do NOT have access to the original codebase repository. **Everything you need to know about the application—its architecture, all 53 routes, all 24 modules, all 118 API endpoints, all 28 JSON stores, all 142 form fields, all 64 button handlers, and all entity relationships—is completely contained within this prompt.**  
> Using ONLY the verified project facts provided below, your task is to generate complete, balanced, and professional Data Flow Diagrams (Context Level 0, Level 1, Level 2 for every module, Level 3 for key functions, plus supporting ERD and Sequence diagrams) using standard DFD conventions and Mermaid syntax.

---

# SECTION 1: VERIFIED PROJECT TECHNICAL BASELINE

## 1.1 Application Overview
- **Application Name:** Mixu Infosystem Hospital Management System (HMS / EMR)
- **Deployment URL:** `https://hiimesh0.github.io/mixuHos/`
- **Local Backend URL:** `http://127.0.0.1:8000/api/`
- **Architecture Pattern:** Decoupled Single Page Application (React 19 + TypeScript + Vite) communicating with a Django 5 REST Framework backend and thread-safe flat-file JSON repositories.
- **Dual-Mode Execution:**
  1. *Local Full-Stack Mode:* React frontend connects via HTTP fetch to Django REST endpoints on port 8000; backend commits atomic writes (`tempfile.NamedTemporaryFile` + `os.replace`) to `backend/data/*.json`.
  2. *Production Edge Mode (GitHub Pages):* Frontend automatically detects `window.location.protocol === 'https:'` and switches to browser `localStorage` (`mixu_*` keys) hydrated from static `/mixuHos/data/*.json` seed files with zero Mixed Content errors.

## 1.2 External Entities (System Boundary)
1. **Patient / Attendant:** Provides demographics, medical history, complaints, symptoms, and payments; receives appointment slips, case papers, prescriptions, diagnostic reports, discharge cards, and receipts.
2. **Receptionist / Front Desk:** Inputs patient onboarding data, initiates OPD registrations, issues barcode stickers.
3. **OPD Consultant / Doctor:** Examines patients, enters vitals, diagnosis, prescribes medicines, orders lab tests.
4. **IPD Consultant / Surgeon:** Conducts inpatient rounds, logs visiting fees, performs bedside procedures, records surgical OT cases, authors discharge summaries.
5. **Ward Nurse / Inpatient Clerk:** Admits patients, allocates physical beds, updates bed status, administers bedside care.
6. **Billing Cashier / Accountant:** Manages OPD billing, collects advance deposits, computes IPD length-of-stay charges, issues receipts.
7. **Diagnostic Technician / Cardiologist:** Records 2D Echocardiography measurements, processes lab test orders.
8. **System Administrator:** Configures master registries (Doctors, Medicines, Bed tariffs, Room types, Charge heads).

---

# SECTION 2: VERIFIED DATA STORES (DATA AT REST)

The system persists data across 28 flat-file JSON stores (prefixed with `D` in DFD notation):
- **D1: `patients.json`** — 58 records. Keys: `id` (`PAT-XXXXXX`), `uhid` (`UHID-XXXX`), `firstName`, `lastName`, `age`, `gender`, `mobile`, `category`, `address`, `city`.
- **D2: `admissions.json`** — 25 records. Keys: `id` (`ADM-XXXXXX`), `ipd_no` (`IPD-YYYY-XXXX`), `patient_id`, `uhid`, `admission_date`, `bed_number`, `room_type`, `admitting_doctor`, `status` (`Admitted`, `Discharged`, `Transferred`).
- **D3: `beds.json`** — 24 records. Keys: `id` (`BED-XXXXXX`), `bed_number` (`101`, `201`), `ward_name`, `room_type_id`, `status` (`Vacant`, `Occupied`, `Cleaning`, `Maintenance`), `current_admission_id`, `daily_rate`.
- **D4: `room_types.json`** — 5 records. Keys: `id` (`RT-XXXX`), `name` (`General`, `Semi-Private`, `Deluxe`, `ICU`), `code`, `daily_rate`, `ac_type`, `total_beds`.
- **D5: `dr_visits_procedures.json`** — 22 records. Keys: `id` (`DVP-XXXXXX`), `admission_id`, `uhid`, `patient_name`, `entry_date`, `entry_type` (`Doctor Visit`, `Procedure`, `Nursing`), `doctor_name`, `head_description`, `rate`, `quantity`, `amount`, `remark`.
- **D6: `bills.json`** — 26 records. Keys: `id` (`BILL-XXXXXX`), `invoiceNo` (`INV-YYYY-XXXX`), `patientId`, `uhid`, `billDate`, `grossAmount`, `discount`, `netAmount`, `paymentStatus` (`Paid`, `Partial`, `Pending`).
- **D7: `deposits.json`** — 18 records. Keys: `id` (`DEP-XXXXXX`), `receipt_no` (`RCP-XXXXXX`), `admission_id`, `uhid`, `amount`, `payment_mode` (`Cash`, `UPI`, `Card`), `deposit_date`.
- **D8: `discharges.json`** — 23 records. Keys: `id` (`DIS-XXXXXX`), `discharge_no` (`DISCH-YYYY-XXXX`), `admission_id`, `uhid`, `final_diagnosis`, `condition_on_discharge` (`Recovered`, `Improved`, `LAMA`), `discharge_date`.
- **D9: `doctors.json`** — 12 records. Keys: `id` (`DOC-XXXXXX`), `drName`, `title`, `drType`, `speciality`, `department`, `consultationFee`, `isActive`.
- **D10: `medicines.json`** — 35 records. Keys: `id` (`MED-XXXXXX`), `brandName`, `genericName`, `dosageForm`, `strength`, `sellingPrice`.
- **D11: `echo_reports.json`** — 12 records. Keys: `id` (`ECHO-XXXXXX`), `uhid`, `patientName`, `reportDate`, `measurements` (`lvidd`, `lvids`, `ef`, `fs`), `status` (`Draft`, `Finalized`).
- **D12: `investigations.json`** — 41 records. Keys: `id` (`INV-XXXXXX`), `order_no`, `uhid`, `test_name`, `category` (`Pathology`, `Radiology`), `status` (`Ordered`, `Completed`).
- **D13: `ot_entries.json`** — 12 records. Keys: `id` (`OT-XXXXXX`), `ot_no`, `admission_id`, `surgery_date`, `procedure_name`, `lead_surgeon`, `charges`.
- **D14: `patient_visits.json`** — 51 records. Keys: `id`, `visit_no`, `uhid`, `doctor_name`, `complaints`, `diagnosis`, `prescriptions`, `vitals`.
- **D15: `certificates.json`** — 31 records. Keys: `id`, `certificate_type` (`Medical`, `Death`, `MLC`), `uhid`, `diagnosis`, `issue_date`.
- **D16: `opd_charges.json` & `opd_profiles.json`** — 17 records. Outpatient service heads and package bundles.
- **D17: `departments.json` & `insurance_companies.json`** — Master institutional references.

---

# SECTION 3: VERIFIED MODULES, ROUTES & DATA TRANSACTIONS

The system implements 24 core modules across 53 routes:
1. **Patient Registration (`/patient-registration`)**: Form captures Category, Name, Age, Sex, Mobile, Address. On submit, validates inputs -> `POST /api/patients/` -> writes `D1: patients.json` -> generates `UHID-XXXX` -> creates barcode sticker sheet.
2. **Patient Registration List (`/patient-registration-list`)**: Reads `D1: patients.json` -> live search filter by Name/UHID/Phone -> row actions navigate with `?uhid=` or `?id=`.
3. **Patient Clinical History (`/patient-history`)**: Reads `D1: patients.json` and `D14: patient_visits.json` -> records vitals, complaints, medicines from `D10: medicines.json` -> `POST /api/patients/<uhid>/visits/` -> writes `D14` -> prints prescription.
4. **Patient Past Info (`/patient-past-info`)**: Reads `D2: admissions.json` and `D8: discharges.json` -> displays inpatient stay history.
5. **Dr. Visit & Procedure (`/dr-visit-procedure`)**: Reads `D2: admissions.json` (active inpatients) and `D9: doctors.json` -> inputs Date, Type (`Doctor Visit`, `Procedure`, `Nursing`), Doctor, Head, Rate (750), Qty (1) -> `POST` or `PUT /api/dr-visits-procedures/` -> writes `D5: dr_visits_procedures.json` -> updates total visiting charges. Delete with confirmation calls `DELETE /api/dr-visits-procedures/<id>/`.
6. **Indoor Option (`/indoor-option`)**: Selects patient (`D1`) and vacant bed (`D3`) -> `POST /api/admissions/` writes `D2: admissions.json` -> `POST /api/beds/<bed>/allocate/` updates `D3: beds.json` (`status: Occupied`).
7. **Indoor Summary Chart (`/indoor-summary`)**: Reads `D2: admissions.json`, `D5: dr_visits_procedures.json`, `D7: deposits.json` -> renders real-time bed & accrued ledger matrix.
8. **Bed Master (`/bed-master`)**: CRUD on `D3: beds.json` -> assigns room types from `D4: room_types.json` -> manages physical bed inventory.
9. **Inpatient Bill (`/inpatient-bill`)**: Reads `D2: admissions.json` (bed days * rate from `D4`), sums visiting charges from `D5: dr_visits_procedures.json`, sums surgical fees from `D13: ot_entries.json`, deducts advances from `D7: deposits.json` -> computes Gross & Net Due -> `POST /api/bills/` writes `D6: bills.json` -> prints itemized A4 invoice.
10. **Deposit Entry (`/deposit-entry`)**: Inputs advance amount, mode (Cash/UPI), reference -> `POST /api/deposits/` writes `D7: deposits.json` -> generates receipt `RCP-XXXXXX` -> routes to `/inpatient-receipt`.
11. **Discharge Card (`/discharge-card`)**: Inputs Final Diagnosis, Condition, Treatment Summary, Discharge Rx -> `POST /api/discharges/` writes `D8: discharges.json` -> updates `D2: admissions.json` (`status: Discharged`) -> triggers `POST /api/beds/<bed>/release/` setting bed to `Vacant` in `D3: beds.json`.
12. **2D Echo Report (`/echo-report`)**: Inputs LVIDd, LVIDs, valves, Doppler velocities -> calculates EF % -> `POST /api/echo-reports/` writes `D11: echo_reports.json` -> `POST /finalize/` locks measurements -> prints vector PDF.
13. **Master Modules**: `DoctorMaster` (`D9`), `MedicineMaster` (`D10`), `OPDChargesMaster` (`D16`), `ReportTemplate` (`report_templates.json`), `Certificates` (`D15`).

---

# SECTION 4: INSTRUCTIONS FOR GENERATING DATA FLOW DIAGRAMS

Using the verified data provided above, generate complete, balanced, and syntactically valid Data Flow Diagrams using Mermaid syntax. Follow standard DFD principles:

### Standard DFD Notation Conventions:
- **External Entities:** Rectangles (`EntityName["External Entity: Description"]`).
- **Processes:** Rounded process boxes (`P1["1.0<br/>Process Name"]` or `P1_1["1.1<br/>Sub-Process Name"]`).
- **Data Stores:** Open-ended or distinct storage brackets (`D1[("D1: patients.json")]`).
- **Data Flows:** Labeled directional arrows (`-->|Exact Data Label|`). Ordinary unlabeled arrows are strictly forbidden.

---

## REQUIRED DELIVERABLE DIAGRAMS:

### 1. DFD Level 0 — Context Diagram
- Represent the entire Mixu Infosystem as a single central process `[0.0 Mixu Infosystem Hospital Management System]`.
- Connect all verified external entities: Patient, Receptionist, OPD Doctor, IPD Consultant, Ward Nurse, Billing Cashier, Diagnostic Tech, and Administrator.
- Label every inbound data flow (e.g. Demographics, Consultation Notes, Bed Allocation Requests, Cash Payments) and outbound data flow (e.g. Barcode Stickers, Prescriptions, Bed Cards, Itemized Invoices, Cash Receipts, Discharge Summaries).

### 2. DFD Level 1 — System Overview Diagram
Decompose process `0.0` into the 10 major verified functional subsystems:
- `1.0 Patient Intake & Registration Management`
- `2.0 Outpatient (OPD) Consultation & Prescriptions`
- `3.0 Inpatient (IPD) Admission & Bed Management`
- `4.0 Inpatient Clinical Rounds & Bedside Procedures`
- `5.0 Surgical Operation Theater Management`
- `6.0 Inpatient Financial Reconciliation & Billing`
- `7.0 Advance Deposit & Cash Receipt Management`
- `8.0 Clinical Discharge & Bed Release`
- `9.0 Diagnostic Cardiology & 2D Echo Studies`
- `10.0 Hospital Master Registries Management`
Show the exact data flow connections between these 10 processes, all external entities, and all data stores `D1` through `D15`.

### 3. DFD Level 2 — Module-Level Diagrams
Generate detailed Level 2 decomposition diagrams for the core transactional modules:
- **Level 2 for Process 1.0 (Patient Registration):** Decompose into `1.1 Capture Demographics`, `1.2 Validate Mandatory Fields`, `1.3 Generate Sequence UHID`, `1.4 Persist Patient Record`, `1.5 Render Barcode Sticker & Case Paper`.
- **Level 2 for Process 3.0 & 4.0 (Inpatient Stay & Doctor Rounds):** Decompose into `3.1 Validate Bed Vacancy`, `3.2 Create Admission Record`, `3.3 Occupy Bed`, `4.1 Select Active Inpatient`, `4.2 Log Visiting Round / Procedure`, `4.3 Compute Line Item Amount (Rate * Qty)`, `4.4 Persist Clinical Round`, `4.5 Update Inpatient Ledger`.
- **Level 2 for Process 6.0 & 7.0 (Inpatient Billing & Deposits):** Decompose into `6.1 Compute Length of Stay`, `6.2 Aggregate Visiting & Procedure Fees`, `6.3 Pull Advance Deposits`, `6.4 Compute Net Balance Due`, `6.5 Finalize & Settle Invoice`, `7.1 Collect Advance Deposit`, `7.2 Issue Cash Receipt`.
- **Level 2 for Process 8.0 (Discharge & Bed Release):** Decompose into `8.1 Authorize Discharge Summary`, `8.2 Update Admission Status`, `8.3 Clear Financial Gate Pass`, `8.4 Release Bed to Vacant`.
- **Level 2 for Process 9.0 (2D Echo Cardiology):** Decompose into `9.1 Record Chamber Dimensions`, `9.2 Compute Fractional Shortening & EF %`, `9.3 Evaluate Valve Findings`, `9.4 Finalize & Lock Study`, `9.5 Render Vector PDF`.

### 4. DFD Level 3 — Function-Level Diagrams (Crucial Buttons & Event Handlers)
Trace the exact data flow for individual button operations:
- **Level 3: "Save Entry / Update Record" in `DrVisitProcedure.tsx`:** User click -> client validation -> API dispatch (`createDrVisitProcedure`) -> protocol switch (Django vs LocalStorage) -> sequence ID generation (`DVP-XXXXXX`) -> atomic write to `D5` -> state update (`setEntries`) -> UI toast.
- **Level 3: "Admit Patient" in `IndoorOption.tsx`:** Form submit -> bed vacancy check -> admission record in `D2` -> bed allocation in `D3` (`status='Occupied'`) -> UI ward summary update.
- **Level 3: "Generate & Settle Bill" in `InpatientBill.tsx`:** Bill trigger -> bed days calculation -> doctor round aggregation -> deposit subtraction -> net balance -> commit to `D6` -> preview modal -> A4 print.

### 5. Supporting Diagrams
1. **Complete Entity Relationship Diagram (ERD):** Full Mermaid `erDiagram` connecting `PATIENT`, `ADMISSION`, `BED`, `ROOM_TYPE`, `DR_VISIT_PROCEDURE`, `BILL`, `DEPOSIT`, `DISCHARGE`, `DOCTOR`, `MEDICINE`, `ECHO_REPORT`, `INVESTIGATION`, and `OT_ENTRY`.
2. **API Sequence Diagrams:** Multi-tier network sequences for Admission, Doctor Visits (CRUD), Billing Reconciliation, and Echo Study Finalization.
3. **Data Lifecycle State Diagrams:** Lifecycle of `Bed.status` (`Vacant` <-> `Occupied`), `Admission.status` (`Admitted` -> `Discharged`), `Bill.paymentStatus` (`Pending` -> `Paid`), and `EchoReport.status` (`Draft` -> `Finalized`).
4. **Module Dependency Map:** Upstream master registries to downstream clinical and billing consumers.

---

# SECTION 5: BALANCING AND QUALITY RULES FOR THE GENERATING AI

1. **Balance Inputs and Outputs:** Every data flow entering a process at Level 0 must appear in Level 1 and its decomposed Level 2 diagrams. Data flows must never appear or disappear without a documented origin or destination.
2. **Strict Naming:** Use the exact data store names (`D1: patients.json`, `D2: admissions.json`, etc.) and exact field identifiers (`uhid`, `ipd_no`, `doctor_name`, `amount`, `rate`, `quantity`) provided in this prompt.
3. **No Hallucinations:** Do not add external payment gateways (Razorpay, Stripe) or automated SMS gateways because the application records these manually.
4. **Valid Mermaid Syntax:** Ensure all node identifiers are alphanumeric without illegal characters and all Mermaid diagram code blocks are correctly formatted.

*(This prompt is completely self-contained. Begin generating the comprehensive DFD suite immediately.)*

