# 04. Relationship & Referential Integrity Report

## Patient Referential Delete Policy (`PatientDetailView.delete`)
Implemented in [views.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/views.py) and [storage.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/storage.py):
- **Active Inpatient Block (`HTTP 409 Conflict`):** If a patient has an `"Admitted"` record in the active data directory, deletion is rejected until discharged so bed occupancy stays consistent.
- **Financial / Clinical History Protection (Soft-Archive):** When linked bills, deposits, visits, admissions, investigations, certificates, or echo reports exist in the active data directory (and `?hard=true` is not passed), `storage.archive()` sets `is_active = False` and `archived_at`. The patient is excluded from active queries (`active_only=True`) and search while preserving financial/clinical audit history.
- **Clean Record Deletion:** When no financial/clinical history exists, `storage.delete()` removes the record permanently.
- **Appointment Cleanup & Audit Trail:** Open `"Scheduled"` / `"Checked-In"` appointments for deleted/archived patients are transitioned to `"Cancelled"`, and `ARCHIVE_PATIENT` / `DELETE_PATIENT` events are logged.

## Cross-Module Consistency
- Bed allocation/release strictly synchronizes `admissions.json` and `beds.json` under combined locks.
- Pharmacy dispensing strictly synchronizes `pharmacy_dispenses.json` and `medicines.json` (`stockQty`) under combined locks with rollback.
- Directory-boundary check (`repo.file_path.parent == storage.file_path.parent`) prevents isolated test suites from cross-reading another directory's records.
