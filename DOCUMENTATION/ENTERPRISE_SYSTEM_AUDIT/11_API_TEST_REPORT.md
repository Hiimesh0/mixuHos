# 11. Backend API Audit & White-Box Test Report

## Endpoint Inventory (`backend/patients/urls.py`)

| Endpoint Family | Methods | View Module | Schema / Validation | Auth / RBAC Enforced? |
|---|---|---|---|---|
| `/api/health/` | `GET` | `views.py` (`HealthCheckView`) | Returns `status`, `service`, `version`, `data_dir_accessible` | Public (expected) |
| `/api/patients/`, `/api/patients/<id>/` | `GET, POST, PUT, PATCH, DELETE` | `views.py` | `PatientSerializer` validates `firstName`, `age`, `mobile`, `referenceBy` | **NO (Unauthenticated `200/201`)** |
| `/api/patients/reports-summary/`, `/api/patients/<id>/reports/` | `GET` | `views.py` | Aggregates Echo, Investigations, Discharges, Certificates | **NO** |
| `/api/patients/<id>/bill/`, `/sticker.pdf`, `/bill.pdf` | `GET, POST` | `views.py` + `bill_pdf.py`, `sticker_pdf.py` | **Warning:** `PatientBillView` lacks negative/overpayment guard (`BND-04`) | **NO** |
| `/api/echo-reports/`, `/<id>/`, `/finalize/` | `GET, POST, PUT, DELETE` | `views.py` | Validates measurements & finalized edit lock | **NO** |
| `/api/doctors/`, `/api/medicines/`, `/api/report-templates/`, `/api/charges/`, `/api/hospital/config/` | `GET, POST, PUT, DELETE` | `views.py` | Typed JSON storage classes | **NO** |
| `/api/departments/`, `/room-types/`, `/beds/`, `/allocate/`, `/release/`, `/operation-groups/`, `/insurance-companies/`, `/visiting-types/`, `/short-forms/`, `/advices/`, `/contacts/`, `/prescription-templates/`, `/opd-*`, `/visit-procedure-headers/` | `GET, POST, PUT, DELETE` | `domain_views.py` | `BaseJSONRepository` atomic writes + validation hooks | **NO** |
| `/api/admissions/`, `/discharges/`, `/deposits/`, `/dr-visits-procedures/`, `/ot-entries/`, `/investigations/`, `/certificates/`, `/bills/` | `GET, POST, PUT, DELETE` | `domain_views.py` | Bed allocation checks active status; **No billing clearance on discharge** | **NO** |
| `/api/accounts/summary/`, `/transactions/`, `/export/` | `GET` | `accounts_views.py` | Reconciles billed, collected, outstanding; supports PDF/XLSX/CSV | **NO (PHI/Financial export open!)** |
| `/api/auth/setup-status/`, `/auth/initial-setup/`, `/auth/login/` | `GET, POST` | `auth_views.py` | `initial-setup` blocks with `403` once 1 user exists; PBKDF2 password check | Public (expected) |
| `/api/auth/me/`, `/roles/`, `/roles/<id>/`, `/users/`, `/users/<id>/`, `/audit-logs/`, `/demo-requests/<id>/<action>/` | `GET, POST, PUT, DELETE` | `auth_views.py` | Prevents `super_admin` deletion & duplicate usernames | **NO (`SEC-04..08` FAILED)** |

---

## Key API Findings
1. **Consistent Dual-Slash Support:** Nearly every endpoint cleanly registers both `/path/` and `/path` (no-slash) preventing CORS/POST redirect failures.
2. **Error Handling (`DEBUG`):** Production `settings.py` now defaults `DEBUG` to `False` via `DJANGO_DEBUG`, preventing traceback exposure on 500s.
3. **Frontend API Client Fragmentation:** All 7 `frontend/src/api/*.ts` modules hardcode `127.0.0.1:8000` independently instead of importing one centralized `API_BASE` helper reading `window.__MIXU_API_URL__`.
4. **Silent Offline Fallbacks:** `authApi.ts`, `patientApi.ts`, `accountsApi.ts`, `clinicalApi.ts`, and `masterApi.ts` silently fall back to `localStorage` if Django is down—which masks backend failures in production hospital setups.
