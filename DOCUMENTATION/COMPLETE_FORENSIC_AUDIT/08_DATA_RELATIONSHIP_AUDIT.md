# FORENSIC AUDIT REPORT 08: DATA RELATIONSHIP AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Relational Integrity, Foreign Key Consistency, Orphan Record Analysis, and Normalization  

---

## 1. Executive Summary of Relational Audit

An exhaustive cross-dataset foreign key evaluation was executed across all 25 JSON files (389 living records).

```
                      +-------------------+
                      |   patients.json   | (58 Records)
                      |    (Root Entity)  |
                      +---------+---------+
                                │
        ┌───────────────────────┼───────────────────────┬───────────────────────┐
        │                       │                       │                       │
        ▼                       ▼                       ▼                       ▼
+---------------+       +---------------+       +---------------+       +---------------+
|admissions.json|       |  bills.json   |       |patient_visits |       |investigations |
| (18 Records)  |       | (25 Records)  |       | (37 Records)  |       | (27 Records)  |
+-------+-------+       +---------------+       +---------------+       +---------------+
        │
   ┌────┴──────────────────────────────┐
   ▼                                   ▼
+---------------+               +---------------+
| deposits.json |               |discharges.json|
| (18 Records)  |               | (10 Records)  |
+---------------+               +---------------+
```

---

## 2. Foreign Key Cross-Reference Integrity Matrix

| Parent Entity | Parent Key | Child Entity | Child Foreign Key | Total Records | Matched Records | Orphaned Records | Status |
|:---|:---|:---|:---|:---:|:---:|:---:|:---:|
| `patients.json` | `uhid` / `id` | `admissions.json` | `patient_id` / `uhid` | 18 | 18 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `bills.json` | `patientId` / `uhid` | 25 | 25 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `deposits.json` | `uhid` | 18 | 18 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `discharges.json` | `patient_id` / `uhid` | 10 | 10 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `dr_visits_procedures.json`| `uhid` / `patient_id` | 22 | 22 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `echo_reports.json` | `uhid` | 12 | 12 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `investigations.json` | `patient_id` / `uhid` | 27 | 27 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `ot_entries.json` | `patient_id` / `uhid` | 12 | 12 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `patient_visits.json` | `patient_id` / `uhid` | 37 | 37 | 0 | **100% Valid** |
| `patients.json` | `uhid` / `id` | `certificates.json` | `patient_uhid` | 17 | 17 | 0 | **100% Valid** |
| `admissions.json` | `id` | `deposits.json` | `admission_id` | 18 | 18 | 0 | **100% Valid** |
| `admissions.json` | `id` | `discharges.json` | `admission_id` | 10 | 10 | 0 | **100% Valid** |
| `admissions.json` | `id` | `dr_visits_procedures.json`| `admission_id` | 22 | 22 | 0 | **100% Valid** |
| `admissions.json` | `id` | `ot_entries.json` | `admission_id` | 12 | 12 | 0 | **100% Valid** |
| `room_types.json` | `id` | `beds.json` | `room_type_id` | 24 | 24 | 0 | **100% Valid** |

---

## 3. Critical Relational Vulnerabilities Uncovered

### 3.1 String-Based Doctor Dependencies (Major Normalization Defect)
Unlike Patient UHIDs which use strict primary keys (`UHID-1001` through `UHID-1058`), Doctor associations across the clinical modules do NOT store `doctor_id`. Instead, they store raw strings:
- In `admissions.json`: Stored as `"admitting_doctor": "Dr. NILESH MAHALE"`
- In `dr_visits_procedures.json`: Stored as `"doctor_name": "Dr. NILESH MAHALE"` (No `doctor_id` field exists in the schema).
- In `ot_entries.json`: Stored as `"lead_surgeon": "Dr. Snehal Mahale"`, `"assistant_surgeon": "Dr. Nilesh Mahale"`.
- In `patient_visits.json`: Stored as `"doctor_name": "Dr. NILESH MAHALE"` (No `doctor_id` field exists).
- In `echo_reports.json`: Stored as `"consultantDr": "Dr. Devang Desai"`, `"referredBy": "DR. NIKUNJ VITHALANI"`.

**Impact**:
1. If a doctor gets married or changes their name in `DoctorMaster.tsx`, past visits, surgeries, and admissions are orphaned from report queries.
2. In relational MySQL, this prevents creating a foreign key constraint `FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON UPDATE CASCADE`.
3. String matching is prone to case-sensitivity errors (e.g. `"Dr. NILESH MAHALE"` vs `"Dr. Nilesh Mahale"`).

---

### 3.2 Inpatient Admission vs Bed Board Desynchronization
- **Forensic Case**: Bed `SEMI-101` (`BED-0009`).
- **In `beds.json`**:
  ```json
  {
    "id": "BED-0009",
    "bed_number": "SEMI-101",
    "status": "Vacant",
    "current_admission_id": null,
    "current_patient_id": null,
    "is_active": true
  }
  ```
- **In `admissions.json`**:
  ```json
  {
    "id": "ADM-000003",
    "ipd_no": "IPD2627/1003",
    "patient_id": "UHID-1021",
    "patient_name": "AutoTimer",
    "bed_number": "SEMI-101",
    "status": "Admitted"
  }
  ```
- **Audit Finding**: Patient `AutoTimer` (`UHID-1021`) is currently admitted in bed `SEMI-101`. However, `beds.json` marks the bed as `Vacant` with no occupant. This allows an admissions clerk to inadvertently admit a second patient into `SEMI-101`, causing a double-booking conflict.

