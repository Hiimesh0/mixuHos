# DFD SOURCE DATA: ENTITY AND RELATIONSHIP INVENTORY

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-11`  

---

## 1. PRIMARY ENTITY DEFINITIONS & SCHEMAS

The system models 18 core business entities extracted directly from persistent JSON stores and Django serializers:

```
[PATIENT] ──1:N── [PATIENT_VISIT] ──1:N── [PRESCRIPTION_ITEM]
   │                      │
  1:N                    N:1
   │                      │
[ADMISSION]            [DOCTOR] ──1:N── [DR_VISIT_PROCEDURE]
   ├──1:1── [DISCHARGE]   │
   ├──1:N── [DEPOSIT]     └──1:N── [OT_ENTRY]
   ├──N:1── [BED] ──N:1── [ROOM_TYPE]
   └──1:N── [BILL] ──1:N── [BILL_ITEM]
```

---

## 2. DETAILED ENTITY & CARDINALITY SPECIFICATION

### 1. `Patient`
- **Primary Identifier:** `id` (`PAT-XXXXXX`) and Natural Key `uhid` (`UHID-XXXX`).
- **Core Attributes:** `category`, `title`, `firstName`, `middleName`, `lastName`, `age`, `ageUnit`, `gender`, `mobile`, `address`, `city`, `pincode`, `relativeName`, `relation`, `createdAt`.
- **Relationships:**
  - One-to-Many (`1:N`) with `PatientVisit` via `uhid`.
  - One-to-Many (`1:N`) with `Admission` via `uhid` / `patient_id`.
  - One-to-Many (`1:N`) with `Bill` via `uhid` / `patientId`.
  - One-to-Many (`1:N`) with `Deposit` via `uhid`.
  - One-to-Many (`1:N`) with `Investigation` via `uhid`.
  - One-to-Many (`1:N`) with `EchoReport` via `uhid`.
  - One-to-Many (`1:N`) with `Certificate` via `uhid`.

### 2. `Admission`
- **Primary Identifier:** `id` (`ADM-XXXXXX`) and Natural Key `ipd_no` (`IPD-YYYY-XXXX`).
- **Core Attributes:** `admission_date`, `admission_time`, `ward_name`, `room_type`, `bed_number`, `daily_bed_charge`, `admitting_doctor`, `provisional_diagnosis`, `initial_deposit`, `status` (`Admitted`, `Discharged`, `Transferred`).
- **Foreign Keys:**
  - `patient_id` / `uhid` -> References `Patient`.
  - `bed_number` -> References `Bed.bed_number`.
- **Relationships:**
  - One-to-One (`1:1`) with `Discharge` via `admission_id`.
  - One-to-Many (`1:N`) with `DrVisitProcedure` via `admission_id`.
  - One-to-Many (`1:N`) with `Deposit` via `admission_id`.
  - One-to-Many (`1:N`) with `OtEntry` via `admission_id`.
  - Many-to-One (`N:1`) with `Bed` via `bed_number`.

### 3. `Bed`
- **Primary Identifier:** `id` (`BED-XXXXXX`) and Natural Key `bed_number` (e.g. `101`, `201`).
- **Core Attributes:** `ward_name`, `daily_rate`, `status` (`Vacant`, `Occupied`, `Cleaning`, `Maintenance`), `is_active`.
- **Foreign Keys:**
  - `room_type_id` -> References `RoomType.id`.
  - `current_admission_id` -> References `Admission.id` (nullable).
  - `current_patient_id` -> References `Patient.uhid` (nullable).

### 4. `DrVisitProcedure`
- **Primary Identifier:** `id` (`DVP-XXXXXX`).
- **Core Attributes:** `entry_date`, `entry_type` (`Doctor Visit`, `Procedure`, `Nursing`), `head_description`, `rate`, `quantity`, `charges`, `amount`, `remark`, `created_at`.
- **Foreign Keys:**
  - `admission_id` -> References `Admission.id`.
  - `uhid` -> References `Patient.uhid`.
  - `doctor_id` -> References `Doctor.id` (optional; falls back to snapshot `doctor_name`).

### 5. `Bill`
- **Primary Identifier:** `id` (`BILL-XXXXXX`) and Natural Key `invoiceNo` (`INV-YYYY-XXXX`).
- **Core Attributes:** `billDate`, `grossAmount`, `discount`, `netAmount`, `paymentStatus` (`Paid`, `Partial`, `Pending`), `paymentMode` (`Cash`, `UPI`, `Card`).
- **Foreign Keys:**
  - `patientId` / `uhid` -> References `Patient`.
  - `admissionId` -> References `Admission.id` (for IPD bills).

### 6. `Doctor`
- **Primary Identifier:** `id` (`DOC-XXXXXX`).
- **Core Attributes:** `title`, `drName`, `drType` (`Hospital Doctor`, `Reference Doctor`, `Both`), `degree`, `speciality`, `department`, `drRegNo`, `mobileNo`, `consultationFee`, `followupFee`, `status` / `isActive`.

---

## 3. RELATIONAL INTEGRITY & SNAPSHOT ATTRIBUTES

1. **Snapshot Name Preservations**:
   - In `DrVisitProcedure`, `doctor_name` is stored as an immutable string snapshot alongside `doctor_id`. This prevents historic billing ledgers from corrupting if a consultant's master profile title or name changes.
2. **Dual-Key Referencing**:
   - Throughout `admissions.json`, `bills.json`, and `dr_visits_procedures.json`, records store both the internal database surrogate key (`patient_id`: `PAT-000001`) and the clinical natural key (`uhid`: `UHID-1001`). Queries in `hospitalApi.ts` resolve against either key for maximum resilience.
3. **No Orphan Integrity Rule**:
   - `BaseJSONRepository` verifies referenced parent keys (`uhid`, `admission_id`, `bed_number`) before committing child rows, ensuring flat-file JSON consistency equivalent to an `ON DELETE RESTRICT` SQL database foreign key.

