# DFD SOURCE DATA: DATA LIFECYCLE AND STATE TRANSITIONS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-13`  

---

## 1. FORMAL STATE MACHINE DEFINITIONS

Every primary transactional entity in Mixu Infosystem maintains an explicit lifecycle state modeled via enumerated attributes in JSON stores:

```
[BED: Vacant] ────────(Admit Patient)────────► [BED: Occupied]
      ▲                                              │
      │                                       (Process Discharge)
(Sanitize / Clear)                                   │
      │                                              ▼
[BED: Cleaning] ◄──────(Release Bed)────────── [BED: Cleaning]
```

---

## 2. ENTITY-BY-ENTITY STATE TRANSITIONS

### 1. `Bed.status`
- **Allowed States:** `'Vacant'`, `'Occupied'`, `'Cleaning'`, `'Maintenance'`.
- **Transitions:**
  - `Vacant` -> `Occupied`: Triggered by `bedApi.allocateBed(bedNumber, admissionId, uhid)` upon inpatient admission in `/indoor-option`.
  - `Occupied` -> `Vacant` (or `Cleaning`): Triggered by `bedApi.releaseBed(bedNumber)` upon patient discharge in `/discharge-card` or `/bed-master`.
  - `Vacant` -> `Maintenance`: Triggered manually in `/bed-master` during repairs.
  - `Maintenance` -> `Vacant`: Triggered in `/bed-master` upon inspection.
- **Side Effects:** Vacant beds appear in the admission selection dropdown; occupied beds are hidden from selection and display the patient's name on `/room-status`.

### 2. `Admission.status`
- **Allowed States:** `'Admitted'`, `'Discharged'`, `'Transferred'`.
- **Transitions:**
  - `[None]` -> `Admitted`: Created upon `admissionApi.admitPatient()`. Bed assigned.
  - `Admitted` -> `Transferred`: Bed number altered in `/indoor-option`. Old bed released; new bed occupied.
  - `Admitted` -> `Discharged`: Triggered by `dischargeApi.processDischarge()`. Sets `discharge_date` to current timestamp; marks admission as finalized.
- **Side Effects:** Only admissions with status `Admitted` appear in `/dr-visit-procedure`, `/indoor-summary`, and `/deposit-entry`.

### 3. `Bill.paymentStatus`
- **Allowed States:** `'Paid'`, `'Partial'`, `'Pending'`.
- **Transitions:**
  - `[None]` -> `Pending`: Bill generated before cash handover.
  - `Pending` -> `Partial`: Partial advance or installment paid in `/part-payment`.
  - `Pending` or `Partial` -> `Paid`: Cash/UPI settlement completed in `/billing` or `/inpatient-bill`.
- **Side Effects:** `Paid` status unlocks the official stamped receipt and triggers gate pass generation.

### 4. `EchoReport.status`
- **Allowed States:** `'Draft'`, `'Finalized'`.
- **Transitions:**
  - `[None]` -> `Draft`: Study measurements recorded in `/echo-report`. All fields editable.
  - `Draft` -> `Finalized`: Triggered by `echoReportApi.finalizeReport()`. Sets `finalized_at` timestamp.
- **Side Effects:** Form controls become `readOnly`; measurement editing is locked; official vector PDF download is enabled.

### 5. `Investigation.status`
- **Allowed States:** `'Ordered'`, `'Sample Collected'`, `'In Progress'`, `'Completed'`.
- **Transitions:**
  - `Ordered` -> `Sample Collected`: Phlebotomist records sample retrieval.
  - `Sample Collected` -> `In Progress`: Lab technician processes specimen.
  - `In Progress` -> `Completed`: Results verified and attached.
- **Side Effects:** Completed tests unlock clinical review in `/patient-history`.

### 6. `Doctor.status` / `Doctor.isActive`
- **Allowed States:** `true` / `'active'`, `false` / `'inactive'`.
- **Transitions:**
  - `active` -> `inactive`: Triggered by `doctorApi.deleteDoctor(id)` (soft-delete).
- **Side Effects:** Inactive doctors are hidden from OPD intake and Inpatient round selection dropdowns (`active_only=true`).

