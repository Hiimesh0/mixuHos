# MIXU INFOSYSTEM — MODULE-BY-MODULE DATA FLOW SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `MOD-FLOW-06`  
**Status:** Complete Forensic Specification of 24 Core Modules  

---

## 1. DATA FLOW ARCHITECTURE TEMPLATE

Every functional module in Mixu Infosystem adheres to the unified data pipeline:
```
User Input 
  → Form Control / State Hook 
  → Client Validation 
  → Event Handler 
  → API Service Method 
  → HTTP Fetch / LocalStorage Fallback 
  → Django REST View / BaseJSONRepository 
  → JSON Storage Read/Write 
  → Response Serializer 
  → React State Update 
  → Re-render & Toast Feedback
```

---

## 2. DETAILED MODULE DATA FLOWS (MODULES 1 TO 24)

### Module 1: Dashboard (`TodayReportDashboard.tsx`)
- **Route:** `/today-report-dashboard`
- **User Action:** Views daily key performance indicators (OPD visits today, IPD admissions today, total revenue collected, active bed occupancy).
- **Frontend Handler:** `loadDashboardData()` called in `useEffect`.
- **API Methods:** `patientApi.getPatients()`, `admissionApi.getAdmissions()`, `patientApi.getBills()`.
- **Backend Endpoints:**
  - `GET /api/patients/`
  - `GET /api/admissions/`
  - `GET /api/bills/`
- **JSON Files Read:** `patients.json`, `admissions.json`, `bills.json`.
- **UI Display:** Metrics cards with summary statistics and daily comparison charts.

```mermaid
sequenceDiagram
    participant UI as Dashboard.tsx
    participant API as patientApi / admissionApi
    participant DB as JSON Storage
    UI->>API: getPatients() & getAdmissions() & getBills()
    API->>DB: Read patients.json, admissions.json, bills.json
    DB-->>API: Active dataset arrays
    API-->>UI: Normalized Entity Objects
    UI->>UI: Filter by today's date (YYYY-MM-DD)
    UI-->>UI: Renders KPI Counters
```

---

### Module 2: Patient Registration (`PatientRegistration.tsx`)
- **Route:** `/patient-registration`
- **User Action:** Enters patient demographics, relative details, mobile, category; clicks "Save Patient".
- **Validation:** Checks mandatory `firstName`, `mobile` (10 digits), `category`.
- **Event Handler:** `handleSavePatient()`
- **API Method:** `patientApi.createPatient(payload)` / `patientApi.updatePatient(id, payload)`
- **Backend Endpoint:** `POST /api/patients/` or `PUT /api/patients/<id>/`
- **JSON File:** `patients.json`
- **UI State Update:** Sets `patient` object, shows green auto-dismiss notification with generated UHID (`UHID-XXXX`), activates Print Sticker and History shortcut buttons.

---

### Module 3: Patient Registration List (`PatientRegistrationList.tsx`)
- **Route:** `/patient-registration-list`
- **User Action:** Types search query or clicks pagination/action buttons.
- **API Method:** `patientApi.getPatients({ search })`
- **Backend Endpoint:** `GET /api/patients/?search=<query>`
- **JSON File:** `patients.json`
- **UI State Update:** `patients` table state filtered in real time; row buttons trigger navigation with `?uhid=` or `?id=`.

---

### Module 4: Patient Clinical History (`PatientHistory.tsx`)
- **Route:** `/patient-history`
- **User Action:** Selects patient by UHID; enters complaints, clinical diagnosis, vitals; prescribes medicines; saves consultation.
- **API Methods:** `clinicalApi.patientVisitsApi.getVisits()`, `clinicalApi.patientVisitsApi.createVisit()`, `masterApi.medicineApi.getMedicines()`.
- **Backend Endpoints:** `GET /api/patients/<uhid>/visits/`, `POST /api/patients/<uhid>/visits/`
- **JSON Files:** `patient_visits.json`, `medicines.json`.
- **UI State Update:** Updates visit timeline; renders printed A4 Rx prescription.

---

### Module 5: Patient Past Info (`PatientPastInfo.tsx`)
- **Route:** `/patient-past-info`
- **User Action:** Reviews previous inpatient admissions, surgical history, past allergies, and discharge diagnoses.
- **API Methods:** `admissionApi.getAdmissions({ uhid })`, `dischargeApi.getDischarges()`.
- **Backend Endpoints:** `GET /api/admissions/?uhid=<uhid>`, `GET /api/discharges/`
- **JSON Files:** `admissions.json`, `discharges.json`.
- **UI State Update:** Renders historical accordion of past hospital stays.

---

### Module 6: Doctor Master (`DoctorMaster.tsx`)
- **Route:** `/doctor-master`
- **User Action:** Adds, edits, or deactivates hospital and reference consultants.
- **API Methods:** `masterApi.doctorApi.getDoctors()`, `createDoctor()`, `updateDoctor()`, `deleteDoctor()`.
- **Backend Endpoints:**
  - `GET /api/doctors/`
  - `POST /api/doctors/`
  - `PUT /api/doctors/<id>/`
  - `DELETE /api/doctors/<id>/`
- **JSON File:** `doctors.json`
- **UI State Update:** Form resets to defaults, table refreshes, toast displays success.

---

### Module 7: Dr Visit & Procedure (`DrVisitProcedure.tsx`)
- **Route:** `/dr-visit-procedure`
- **User Action:** Records consultant rounds, bedside dressings, nursing charges for admitted inpatients; performs full CRUD.
- **API Methods:** `drVisitProcedureApi.getDrVisitProcedures()`, `createDrVisitProcedure()`, `updateDrVisitProcedure()`, `deleteDrVisitProcedure()`.
- **Backend Endpoints:**
  - `GET /api/dr-visits-procedures/`
  - `POST /api/dr-visits-procedures/`
  - `PUT /api/dr-visits-procedures/<id>/`
  - `DELETE /api/dr-visits-procedures/<id>/`
- **JSON File:** `dr_visits_procedures.json`
- **UI State Update:** Recalculates total patient visiting charges, updates table immediately, clears edit form.

```mermaid
sequenceDiagram
    participant User
    participant UI as DrVisitProcedure.tsx
    participant API as drVisitProcedureApi
    participant Backend as Django / LocalStorage
    participant JSON as dr_visits_procedures.json

    User->>UI: Enters Date, Doctor, Service Head, Rate (750), Qty (1)
    User->>UI: Clicks "Save Entry"
    UI->>UI: Validates Patient selection & Description
    UI->>API: createDrVisitProcedure(payload)
    API->>Backend: POST /api/dr-visits-procedures/
    Backend->>JSON: Appends entry with generated DVP-XXXXXX ID
    JSON-->>Backend: Confirmed write
    Backend-->>API: 201 Created {item: {...}}
    API-->>UI: Created normalized record
    UI->>UI: Appends to table & updates Total Charges counter
    UI-->>User: Green success banner displayed
```

---

### Module 8: OPD Charges Master (`OPDChargesMaster.tsx`)
- **Route:** `/opd-charges-master`
- **User Action:** Creates individual outpatient billable heads (e.g. ECG, Nebulization, Consultation).
- **Backend Endpoints:** `GET /api/opd-charges/`, `POST /api/opd-charges/`, `PUT /api/opd-charges/<id>/`, `DELETE /api/opd-charges/<id>/`.
- **JSON File:** `opd_charges.json`

---

### Module 9: OPD Charges Profile (`OPDChargesProfile.tsx`)
- **Route:** `/opd-charges-profile`
- **User Action:** Bundles multiple charge heads into reusable clinical packages (e.g. "Full Body Checkup").
- **Backend Endpoints:** `GET /api/opd-profiles/`, `POST /api/opd-profiles/`, `PUT /api/opd-profiles/<id>/`.
- **JSON File:** `opd_profiles.json`

---

### Module 10: Visit Procedure Header Master (`VisitProcedureHeaderMaster.tsx`)
- **Route:** `/visit-procedure-header-master`
- **User Action:** Standardizes service head names used in doctor visits and bedside procedures.
- **Backend Endpoints:** `GET /api/visit-procedure-headers/`, `POST /api/visit-procedure-headers/`.
- **JSON File:** `visit_procedure_headers.json`

---

### Module 11: Admission Management (`IndoorOption.tsx`)
- **Route:** `/indoor-option`
- **User Action:** Admits patient to ward, allocates bed, sets provisional diagnosis.
- **Backend Endpoints:** `GET /api/admissions/`, `POST /api/admissions/`, `POST /api/beds/<bed>/allocate/`.
- **JSON Files:** `admissions.json`, `beds.json`.

---

### Module 12: Bed Master (`BedMaster.tsx`)
- **Route:** `/bed-master`
- **User Action:** Manages bed inventory, assigns room types, inspects current occupancy status.
- **Backend Endpoints:** `GET /api/beds/`, `POST /api/beds/`, `PUT /api/beds/<id>/`, `POST /api/beds/<bed>/release/`.
- **JSON File:** `beds.json`

---

### Module 13: Room Type Master (`RoomTypeMaster.tsx`)
- **Route:** `/room-type-master`
- **User Action:** Defines room categories (General, Semi-Private, Deluxe, ICU) and base daily rates.
- **Backend Endpoints:** `GET /api/room-types/`, `POST /api/room-types/`, `PUT /api/room-types/<id>/`.
- **JSON File:** `room_types.json`

---

### Module 14: Indoor Summary Chart (`IndoorSummaryChart.tsx`)
- **Route:** `/indoor-summary`
- **User Action:** Inspects interactive visual matrix of all active inpatients, bed assignments, length of stay, and total accrued ledger charges.
- **Backend Endpoints:** `GET /api/admissions/`, `GET /api/dr-visits-procedures/`, `GET /api/deposits/`.
- **JSON Files:** `admissions.json`, `dr_visits_procedures.json`, `deposits.json`.

---

### Module 15: Inpatient Bill (`InpatientBill.tsx`)
- **Route:** `/inpatient-bill`
- **User Action:** Generates comprehensive interim or final inpatient invoice; reconciles bed charges, rounds, surgery, and deposits.
- **Backend Endpoints:** `GET /api/bills/`, `POST /api/bills/`, `GET /api/deposits/`, `GET /api/dr-visits-procedures/`.
- **JSON Files:** `bills.json`, `deposits.json`, `dr_visits_procedures.json`, `admissions.json`.

---

### Module 16: Deposit Entry (`DepositEntry.tsx`)
- **Route:** `/deposit-entry`
- **User Action:** Records advance or interim cash/UPI deposit against admitted patient's IPD number.
- **Backend Endpoints:** `GET /api/deposits/`, `POST /api/deposits/`, `PUT /api/deposits/<id>/`.
- **JSON File:** `deposits.json`

---

### Module 17: Inpatient Receipt (`InpatientReceipt.tsx`)
- **Route:** `/inpatient-receipt`
- **User Action:** Searches deposit or settlement receipt; renders formal printed cash receipt.
- **Backend Endpoints:** `GET /api/deposits/?receipt_no=<no>`
- **JSON File:** `deposits.json`

---

### Module 18: Investigation Ordered (`InvestigationOrdered.tsx`)
- **Route:** `/investigation-ordered`
- **User Action:** Lab technician / nurse logs ordered diagnostic tests (Pathology, Radiology) and status.
- **Backend Endpoints:** `GET /api/investigations/`, `POST /api/investigations/`, `PUT /api/investigations/<id>/`.
- **JSON File:** `investigations.json`

---

### Module 19: Operation Theater Entry (`OtEntry.tsx`)
- **Route:** `/ot-entry`
- **User Action:** Surgeon logs major/minor surgical procedures, anesthesia details, surgeons, and OT charges.
- **Backend Endpoints:** `GET /api/ot-entries/`, `POST /api/ot-entries/`, `PUT /api/ot-entries/<id>/`.
- **JSON File:** `ot_entries.json`

---

### Module 20: Medicine Master (`MedicineMaster.tsx`)
- **Route:** `/medicine-master`
- **User Action:** Pharmacy catalog management (brand name, generic name, strength, dosage form, reorder level).
- **Backend Endpoints:** `GET /api/medicines/`, `POST /api/medicines/`, `PUT /api/medicines/<id>/`, `DELETE /api/medicines/<id>/`.
- **JSON File:** `medicines.json`

---

### Module 21: Report Template Master (`ReportTemplate.tsx`)
- **Route:** `/report-template`
- **User Action:** Configures reusable rich-text templates for clinical reports, ultrasound, discharge summaries.
- **Backend Endpoints:** `GET /api/report-templates/`, `POST /api/report-templates/`, `PUT /api/report-templates/<id>/`.
- **JSON File:** `report_templates.json`

---

### Module 22: Echo Report (`EchoReport.tsx`)
- **Route:** `/echo-report`
- **User Action:** Enters 2D Echocardiography study measurements (LVIDd, LVIDs, EF %, Valves, Doppler velocities); finalizes and prints PDF report.
- **Backend Endpoints:** `GET /api/echo-reports/`, `POST /api/echo-reports/`, `POST /api/echo-reports/<id>/finalize/`.
- **JSON File:** `echo_reports.json`

---

### Module 23: Patient Barcode & Sticker (`BarcodeCameraModal.tsx` & `patientStickerGenerator.ts`)
- **Route:** Modal accessible from `/patient-registration`
- **User Action:** Scans physical patient barcode card via webcam or prints 24-label sticker sheet.
- **Libraries Used:** `@zxing/library`, `jsbarcode`, `jspdf`.
- **JSON File:** Resolves to `patients.json`.

---

### Module 24: Medical, Death & MLC Certificates
- **Routes:** `/medical-certificate`, `/death-certificate`, `/mlc-certificate`, `/certificate-template`
- **User Action:** Issues legal hospital certificates with standardized formats, patient demographics, and signatures.
- **Backend Endpoints:** `GET /api/certificates/`, `POST /api/certificates/`, `PUT /api/certificates/<id>/`.
- **JSON File:** `certificates.json`

