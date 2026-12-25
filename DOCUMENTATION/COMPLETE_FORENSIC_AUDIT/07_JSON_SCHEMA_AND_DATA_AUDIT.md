# FORENSIC AUDIT REPORT 07: JSON SCHEMA AND STORAGE DATA AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Complete Forensic Inspection of All 25 JSON Storage Entities in `backend/data/`  

---

## 1. Storage Architecture & Envelope Structure

All persistent hospital data is stored in `backend/data/` as human-readable JSON files. The persistence engine utilizes two structural conventions:
1. **Standard Envelope Pattern**: Encapsulates metadata, autoincrement sequence counters, ISO timestamps, and the record array.
   ```json
   {
     "entity": "admissions",
     "last_sequence": 18,
     "created_at": "2026-11-13T09:40:56.653138",
     "updated_at": "2026-11-16T16:21:25.000000",
     "admissions": [ ... ]
   }
   ```
2. **Legacy Flat Envelope Pattern**: Files created during earlier prototyping phases omit envelope metadata and provide only the root array key.
   ```json
   {
     "doctors": [ ... ]
   }
   ```

---

## 2. Master JSON Inventory & Schema Specifications

| Index | File Name | Envelope Key | Record Count | File Size (Bytes) | Schema Style | Primary Key Format | Foreign Keys Present |
|:---:|:---|:---|:---:|:---:|:---:|:---|:---|
| 1 | `admissions.json` | `admissions` | 18 | 16,378 | Envelope | `ADM-000001` | `uhid`, `patient_id`, `bed_number` |
| 2 | `advices.json` | `advices` | 4 | 1,276 | Envelope | `ADV-0001` | None |
| 3 | `beds.json` | `beds` | 24 | 10,034 | Envelope | `BED-0001` | `room_type_id`, `current_patient_id` |
| 4 | `bills.json` | `bills` | 25 | 31,692 | Legacy | `BILL-0001` | `patientId`, `uhid` |
| 5 | `certificates.json` | `certificates` | 17 | 14,767 | Envelope | `CERT-000001` | `patient_uhid` |
| 6 | `charge_master.json` | `charges` | 8 | 981 | Legacy | `CHG-001` | None |
| 7 | `contacts.json` | `contacts` | 6 | 1,865 | Envelope | `CNT-0001` | None |
| 8 | `departments.json` | `departments` | 14 | 3,567 | Envelope | `DEP-0001` | None |
| 9 | `deposits.json` | `deposits` | 18 | 9,731 | Envelope | `DEP-000001` | `admission_id`, `uhid` |
| 10 | `discharges.json` | `discharges` | 10 | 14,317 | Envelope | `DIS-000001` | `admission_id`, `uhid` |
| 11 | `doctors.json` | `doctors` | 12 | 8,968 | Legacy | `DR-101` | `department` (Name string) |
| 12 | `dr_visits_procedures.json`| `entries` | 22 | 13,622 | Envelope | `DVP-000001` | `admission_id`, `uhid`, `patient_id` |
| 13 | `echo_reports.json` | `echo_reports`| 12 | 17,869 | Legacy | `ECHO-1001` | `uhid` |
| 14 | `insurance_companies.json` | `insurance_companies`| 5 | 1,604 | Envelope | `INS-0001` | None |
| 15 | `investigations.json` | `investigations`| 27 | 36,730 | Envelope | `INV-000001` | `patient_id`, `uhid` |
| 16 | `medicines.json` | `medicines` | 35 | 14,665 | Legacy | `MED-101` | None |
| 17 | `operation_groups.json` | `operation_groups`| 5 | 1,181 | Envelope | `OPG-0001` | None |
| 18 | `ot_entries.json` | `entries` | 12 | 10,478 | Envelope | `OT-000001` | `admission_id`, `uhid`, `patient_id` |
| 19 | `patient_visits.json` | `visits` | 37 | 52,085 | Envelope | `VST-000001` | `patient_id`, `uhid` |
| 20 | `patients.json` | `patients` | 58 | 55,219 | Legacy | `UHID-1001` | None (Root Entity) |
| 21 | `prescription_templates.json`| `templates` | 2 | 1,629 | Envelope | `PRX-0001` | None |
| 22 | `report_templates.json` | `templates` | 5 | 4,593 | Legacy | `TMP-101` | None |
| 23 | `room_types.json` | `room_types` | 5 | 1,201 | Envelope | `RMT-000001` | None |
| 24 | `short_forms.json` | `short_forms` | 8 | 1,591 | Envelope | `SF-0001` | None |
| 25 | `visiting_types.json` | `visiting_types`| 5 | 897 | Envelope | `VT-0001` | None |
| **TOTALS** | **25 JSON Stores** | — | **389 Records** | **316,602 Bytes** | — | — | — |

---

## 3. Storage Concurrency & Write Integrity

### 3.1 Concurrency Locking Mechanism
All write operations across the 25 files are handled through `backend/patients/services.py` and `backend/patients/domain_services.py`. Writes are wrapped in a thread-safe and process-safe context manager:
```python
@contextmanager
def file_lock(filepath):
    # Uses portalocker on Windows and fcntl on Linux
    # Ensures atomic writes via tempfile replace
```
This prevents race conditions and corrupted JSON when multiple concurrent HTTP requests update the same file simultaneously.

### 3.2 Dual-Storage Desynchronization
When Vite operates in client-only mode (or during local network interruptions), `frontend/src/api/patientApi.ts` falls back to `getFallbackStorage()` / `saveFallbackStorage()`.
- Data written to browser `localStorage` does NOT sync automatically to backend JSON when connection resumes.
- Operators switching between different browsers or private windows will see divergent patient records if the backend API was temporarily unavailable during record creation.

