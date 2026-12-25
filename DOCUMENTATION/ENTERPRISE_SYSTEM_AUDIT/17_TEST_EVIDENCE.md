# 17. Reproducible Test Evidence Log

All commands and outputs recorded from actual executions on `2026-12-20` (and desktop build smoke test `2026-12-19`) in `c:\Users\kanth\Desktop\Project_1`.

---

## 1. Django Backend Unit Suite
**Command:** `cd backend; python manage.py test patients`  
**Result:** `Ran 47 tests in 5.073s — OK` (`Exit Code: 0`)

---

## 2. Comprehensive End-to-End Functional Workflow Verification
**Command:** `cd backend; python verify_full_functional_workflows.py`  
**Result:** `Ran 5 tests in 0.041s — OK` (`Exit Code: 0`)
- Lifecycle 1 (Registration → OPD → Billing → Math Reconciliation): PASSED
- Lifecycle 2 (Admission → Bed → Visit → OT → Discharge): PASSED
- Lifecycle 3 (2D Echo Report & Indication key preservation): PASSED
- Lifecycle 4 (`Revenue ₹37,950.00 == Collected ₹30,175.00 + Due ₹7,775.00`): PASSED
- Lifecycle 5 (RBAC Roles, Granular Permissions & Password Hashes): PASSED

---

## 3. Isolated White-Box Security, Boundary, Resilience & Concurrency Suite
**Script:** `scratch/whitebox_audit.py` (executed against temporary `MIXU_DATA_DIR`, cleaned up after run; production `backend/data/*.json` untouched)  
**Key Outputs:**
- `SEC-01..07` (Unauthenticated `GET` to patients, accounts summary/export, users, roles, audit-logs, auth/me): All returned `HTTP 200` (**FAIL**)
- `SEC-08` (Unauthenticated `POST /api/users/` with `role_id=super_admin`): Returned `HTTP 201` (**FAIL — Critical Privilege Escalation**)
- `BND-01..03` (Empty `firstName`, phone `'12'`, negative age `'-5'`): Returned `HTTP 400` (**PASS**)
- `INT-01` (Valid `POST /api/patients/`): `HTTP 201 (UHID-1001)` (**PASS**)
- `BND-04` (Discount `9999` & overpayment `10000` on `₹500` bill): Accepted with `HTTP 200` (**WARN**)
- `DAT-01` (`IndoorAdmissionRepository` reading `[]` JSON): Returned `list len=0` (**PASS**)
- `DAT-02` (Corrupted `{corrupt_json_data`): Raised `StorageError`, `preserved=True` (**PASS**)
- `CON-01` (`10` threads × `5` creates): `stored=50, unique_uhids=50, errors=0` (**PASS**)

---

## 4. Production JSON Referential Integrity Check
**Summary Output (Read-Only Python Audit on `backend/data/*.json`):**
- `patients.json`: `58` records (`58` unique UHIDs)
- `bills.json` (`26`), `admissions.json` (`40`), `discharges.json` (`38`), `deposits.json` (`18`), `patient_visits.json` (`66`), `echo_reports.json` (`12`), `investigations.json` (`56`): `0` orphan UHIDs, `100%` unique primary `id` keys.
- `beds.json`: `24` beds total, `8` marked occupied == `8` active admissions (`diff = set()`).

---

## 5. Packaged Desktop Backend Smoke Test (`v1.0.2`)
**Binary:** `frontend/release/win-unpacked/resources/backend/mixu-backend.exe` against isolated `MIXU_DATA_DIR` on port `18002`:
- `GET /api/health/` → `ok`
- `GET /api/auth/setup-status/` → `needs_setup: True`
- `POST /api/auth/initial-setup/` → `201 Created`, `created_at: 2026-12-19T18:53:33.843690+05:30`
- Duplicate `POST /api/auth/initial-setup/` → `403`
- `POST /api/auth/login/` → `True`
