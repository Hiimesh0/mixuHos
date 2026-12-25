# Mixu Hospital — Implementation Changelog (`v1.0.2` → `v1.0.5`)

## `v1.0.5` (P3 Multi-Branch, Blood Bank, HL7 FHIR R4 & Relational DB Migration)
- **Added** `backend/patients/models.py`, `backend/patients/migrations/0001_initial.py`, `backend/patients/management/commands/migrate_json_to_db.py`: Indexed ORM models and idempotent JSON-to-SQL (`sqlite`/`postgresql`) migration tooling.
- **Updated** `backend/hospital_backend/settings.py`: Opt-in `MIXU_DB_ENGINE` (`sqlite` / `postgresql`) preserving `DATABASES = {}` for default desktop JSON mode.
- **Updated** `backend/patients/repositories.py`, `domain_views.py`, `urls.py`, `security.py`, `auth_views.py`: Added `BranchRepository`, `BloodBankRepository`, `FhirPatientBundleView` (`/api/fhir/Patient/<uhid>/`), and `enterprise_p3` page registry (`60` total pages).
- **Updated** `frontend/src/api/workflowApi.ts`, `authApi.ts`, `App.tsx`, `electron/main.cjs`, `frontend/src/components/Login/Login.tsx` (removed hardcoded default/demo credentials in production), `frontend/src/components/Enterprise/AppointmentsQueue.tsx` (added `<input list="appt-doctors-list">` + `<datalist>` so fresh installs with empty Doctor Master can book appointments), `frontend/build-resources/default-config/branches.json`, `roles.json`, `frontend/package.json` (`1.0.5`).
- **Added** `frontend/public/mixu-config.js` (prevents 404 console error in non-Electron browser/preview builds while Electron's `startStaticDistServer` continues serving dynamic runtime config).
- **Added** `frontend/src/components/Enterprise/EnterpriseP3Hub.tsx`.
- **Updated** `backend/patients/tests.py`: Added `P3EnterpriseFeaturesAndMigrationTests` (total **60** automated tests).

## `v1.0.4` (P2 Finance Operations, Admission Normalization & System Backup)
- Added `RefundRequestRepository` (gated by `approve`), `ExpenseRepository`, `CashierClosingRepository`, `TPAClaimRepository`, `SystemHealthBackupView` (`/api/system/backup/` sanitized ZIP), `admission_no` normalization, `FinanceOperations.tsx`, and `SystemHealthBackup.tsx`.

## `v1.0.3` (P0 Security & P1 Enterprise Role/Workflow Completion)
- Implemented `MixuTokenAuthentication`, deny-by-default `MixuDefaultPermission`, `/api/auth/logout/`, session revocation, per-install `SECRET_KEY`, loopback `ALLOWED_HOSTS`, `BillValidationError`, `10` roles with landing routes, `<ProtectedRoute>` guards, and 7 P1 UI modules (`HospitalDashboard`, `DoctorDashboard`, `AppointmentsQueue`, `PharmacyDispensing`, `LabQueue`, `NursingStation`, `AuditLogViewer`).
