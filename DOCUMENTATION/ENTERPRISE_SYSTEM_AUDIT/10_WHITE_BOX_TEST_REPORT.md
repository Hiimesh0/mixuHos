# 10. White-Box Testing Report (Executed Results)

All tests below were executed directly against the Mixu codebase in isolated environments (`SimpleTestCase` temp directories and isolated `MIXU_DATA_DIR`), **never mutating production JSON files**.

## Summary of Executed Test Suites

| Suite | Tests Executed | Passed | Failed | Warnings | Evidence Source |
|---|---:|---:|---:|---:|---|
| Django Backend Unit Suite (`python manage.py test patients`) | 47 | **47** | 0 | 0 | `backend/patients/tests.py` |
| End-to-End Functional Workflow Verification (`verify_full_functional_workflows.py`) | 5 | **5** | 0 | 0 | `backend/verify_full_functional_workflows.py` |
| Isolated White-Box Security, Boundary, Resilience & Concurrency Suite (`whitebox_audit.py`) | 16 | **7** | **8** | **1** | `scratch/whitebox_audit.py` |
| **TOTAL EXECUTED** | **68** | **59** | **8** | **1** | Reproducible CLI outputs |

---

## White-Box Test Matrix (`whitebox_audit.py`)

| Test ID | Category | Test Case | Expected Result | Actual Observed Result | Status |
|---|---|---|---|---|---|
| `SEC-01` | Auth / RBAC | Unauthenticated `GET /api/patients/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-02` | Auth / RBAC | Unauthenticated `GET /api/accounts/summary/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-03` | Auth / RBAC | Unauthenticated `GET /api/accounts/export/?format=csv` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-04` | Auth / RBAC | Unauthenticated `GET /api/users/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-05` | Auth / RBAC | Unauthenticated `GET /api/roles/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-06` | Auth / RBAC | Unauthenticated `GET /api/audit-logs/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-07` | Auth / RBAC | Unauthenticated `GET /api/auth/me/` | `401` / `403` | `HTTP 200` | **FAIL** |
| `SEC-08` | Privilege Escalation | Unauthenticated `POST /api/users/` (`role_id=super_admin`) | `401` / `403` | `HTTP 201` (Created!) | **FAIL** |
| `BND-01` | Validation | `POST /api/patients/` with empty `firstName` | `400 Bad Request` | `HTTP 400` | **PASS** |
| `BND-02` | Validation | `POST /api/patients/` with invalid mobile `'12'` | `400 Bad Request` | `HTTP 400` | **PASS** |
| `BND-03` | Validation | `POST /api/patients/` with negative age `'-5'` | `400 Bad Request` | `HTTP 400` | **PASS** |
| `INT-01` | Persistence | `POST /api/patients/` valid creation + UHID | `201 Created` (`UHID-1001`) | `HTTP 201 (UHID-1001)` | **PASS** |
| `BND-04` | Billing Boundary | `POST /api/patients/<uhid>/bill/` with `discountValue=9999` & `amountReceived=10000` on `₹500` bill | `400` or clamped | `HTTP 200` (accepted without validation error) | **WARN** |
| `DAT-01` | Fresh Install | `IndoorAdmissionRepository` reading `[]` array JSON | Empty `[]` without crash | Returned `list len=0` | **PASS** |
| `DAT-02` | Resilience | Corrupted `{corrupt_json_data` read on `PatientJSONStorage` | Raises `StorageError` & preserves file | `StorageError`, `preserved=True` | **PASS** |
| `CON-01` | Concurrency | 10 threads × 5 concurrent `create()` = 50 patients | 50 stored, 50 unique UHIDs, 0 errors | `stored=50, unique_uhids=50, errors=0` | **PASS** |

---

## Frontend Build & TypeScript Verification
- `npx tsc --noEmit`: Passed with `0` errors prior to production build.
- `vite build`: Passed cleanly (`2521` modules).
- `MixuHospital-Setup.exe` (`v1.0.2`) packaged `mixu-backend.exe` smoke-tested against isolated `MIXU_DATA_DIR`: `/api/health/`, `/api/auth/setup-status/`, `/api/auth/initial-setup/`, duplicate `403` block, and `/api/auth/login/` all succeeded (`200`/`201`/`403`).
