# 03. Database Architecture, Locking & ACID Implementation

## Dual Storage Modes (`settings.py` & `models.py`)
1. **Desktop Single-Clinic Mode (JSON + OS/Thread `InterProcessFileLock` + Atomic Temp-Replace):**
   - Uses `InterProcessFileLock` (`msvcrt` on Windows / `fcntl` on POSIX + `threading.RLock`) and `NamedTemporaryFile` + `os.replace` writes.
   - **Hardened Atomicity:**
     - `BedRepository.allocate_bed` rejects allocating an already `Occupied` bed (`ValidationError`), preventing double booking.
     - `IndoorAdmissionRepository.admit_patient` holds `bed_repo._lock, self._lock` and rolls back the created admission (`hard=True`) if bed allocation fails.
     - `PharmacyDispenseRepository.dispense_items` holds `store._lock, self._lock` and rolls back deducted `stockQty` / `availability` if dispense persistence fails.
2. **ACID Relational Database Mode (`MIXU_DB_ENGINE=sqlite|postgresql`):**
   - Indexed ORM schema in [models.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/models.py) and [0001_initial.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/migrations/0001_initial.py) covering `HospitalBranchRecord`, `HospitalRoleRecord`, `HospitalStaffRecord`, `HospitalPatientRecord`, `HospitalAdmissionRecord`, `HospitalBillRecord`, `HospitalAppointmentRecord`, `BloodBankUnitRecord`, `HospitalAuditLogRecord`.
   - Idempotent migration via `python manage.py migrate_json_to_db`.
   - Verified `transaction.atomic()` rollback (`test_django_orm_acid_transaction_rollback`) and 100,000-record indexed lookup (`0.58 ms`) against SQLite.
   - For multi-computer concurrent hospital LAN deployments, configure `MIXU_DB_ENGINE=postgresql` on a centralized Django server; note that per-PC local JSON files do not replicate across separate PCs without a shared server.
