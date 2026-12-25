# 07. Database and Data Relationships

## 1. Storage Architecture
- **Authoritative Runtime Store (Default Desktop):** JSON files in `MIXU_DATA_DIR` (`%APPDATA%\...\data` in Electron or `backend/data` in dev) locked via `InterProcessFileLock`.
- **Optional Relational SQL Store (`MIXU_DB_ENGINE=sqlite|postgresql`):** Indexed Django ORM models in `backend/patients/models.py` (`HospitalBranchRecord`, `HospitalRoleRecord`, `HospitalStaffRecord`, `HospitalPatientRecord`, `HospitalAdmissionRecord`, `HospitalBillRecord`, `HospitalAppointmentRecord`, `BloodBankUnitRecord`, `HospitalAuditLogRecord`), populated idempotently via `python manage.py migrate_json_to_db`.

## 2. JSON Collections & Primary Identifiers
| Collection File | Root Key | Primary ID / Key | Linked Identifiers (Logical Foreign Keys) | Delete / Archive Rule |
|---|---|---|---|---|
| `patients.json` | `patients` | `id`, `uhid` (unique `UHID-####`) | Referenced by all clinical, IPD, billing, appointment modules | Hard delete if clean; soft-archive (`is_active=false`) if billed/clinical; `409` if `Admitted` |
| `appointments.json` | `appointments` | `id` (`APT-######`), `token_no` (`OPD-###`) | `uhid` / `patient_id` (optional for walk-ins) | `BaseJSONRepository.delete` (soft `is_active=false` or `?hard=true`) |
| `patient_visits.json` | `visits` | `id` (`VST-######`) | `uhid`, `patient_id`, `invoice_no` | Soft delete by default |
| `admissions.json` | `admissions` | `id` (`ADM-######`), `ipd_no`, `admission_no` | `uhid`, `patient_id`, `bed_number` (1:1 active bed) | Atomic bed allocation (`allocate_bed`) & release (`release_bed`) |
| `beds.json` | `beds` | `id` (`BED-######`), `bed_number` | `room_type_id`, `current_admission_id`, `current_patient_id` | Cannot allocate if `status == "Occupied"` |
| `discharges.json` | `discharges` | `id` (`DIS-######`), `discharge_no` | `admission_id`, `ipd_no`, `uhid`, `bed_number` | Marks admission `Discharged` & calls `bed_repo.release_bed` |
| `bills.json` | `bills` | `id`, `invoiceNumber` (`OPD2627/...` or `IPD...`) | `patientId`, `uhid`, `patient_id` | Persistent audit trail; sequential counter `last_sequence` |
| `deposits.json` | `deposits` | `id` (`DEP-REC-######`), `receipt_no` | `uhid`, `patient_id`, `ipd_no` | Financial receipt history preserved |
| `dr_visits_procedures.json` | `entries` | `id` (`DVP-######`) | `admission_id`, `ipd_no`, `uhid` | Soft delete by default |
| `ot_entries.json` | `entries` | `id` (`OT-######`), `ot_no` | `admission_id`, `ipd_no`, `uhid` | Soft delete by default |
| `investigations.json` | `investigations` | `id` (`INV-######`), `order_no` | `uhid`, `patient_id` | Soft delete by default |
| `echo_reports.json` | `echo_reports` | `id` (`ECHO-######`) | `uhid`, `referredBy`, `consultantDr` | Protected update when finalized (`status == "Finalized"`) |
| `certificates.json` | `certificates` | `id` (`CERT-######`), `certificate_no` | `uhid`, `patient_id` | Soft delete by default |
| `pharmacy_dispenses.json` | `dispenses` | `id` (`DSP-######`), `dispense_no` | `uhid`, `visit_id`, `items[].medicine_id` | Atomic stock deduction & rollback on error |
| `medicines.json` | `medicines` | `id` (`MED-######`) | `stockQty`, `sellingPrice` | Soft deactivate or `?force=true` |
| `doctors.json` | `doctors` | `id` (`DOC-######`) | `drName`, `speciality`, `department` | Soft deactivate (`status="inactive"`) or `?force=true` |
| `nursing_tasks.json` | `tasks` | `id` (`NRS-######`) | `uhid`, `admission_id`, `bed_number` | Soft delete by default |
| `refund_requests.json` | `refunds` | `id` (`RFD-######`) | `uhid`, `invoice_no` | `Pending → Approved|Rejected` (`approve` perm) |
| `expenses.json`, `cashier_closings.json`, `tpa_claims.json` | `expenses`, `closings`, `claims` | `EXP-*`, `CLS-*`, `TPA-*` | `uhid`/`ipd_no` (on TPA claims) | Standard repository CRUD |
| `branches.json`, `blood_bank.json` | `branches`, `units` | `BRN-*`, `BLD-*` (`bag_no`) | `reserved_uhid`, `issued_uhid` | `Available → Reserved → Issued` |
| `roles.json`, `users.json`, `sessions.json`, `audit_logs.json`, `demo_requests.json` | JSON arrays | `id` (`USR-*`, `LOG-*`, `DEM-*`, `token`) | `user.role_id → roles.id`, `session.user_id → users.id` | Last `super_admin` protected; password reset/deactivation revokes tokens |

## 3. Structural & Relationship Findings
- **Logical vs Enforced Foreign Keys:** In JSON mode, `uhid` / `patient_id` are string-matched logical references rather than SQL foreign keys. Active inpatient deletion is guarded in `PatientDetailView.delete()`, while `models.py` ORM tables also store flat `uhid` / `admission_id` strings for schema flexibility during JSON migration.
- **Authoritative Source of Truth:** Live backend sessions use Django REST (`/api/...`) only (`isOfflineDemoMode() === false`), clearing legacy operational `localStorage` caches on startup and logout.
