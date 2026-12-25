# 02. Data Consistency & Deletion Resurrection — Root Cause Analysis

## Reported Symptom
Deleting individual records or deleting all records caused old sample/deleted records to remain visible or reappear after refresh.

## Verified Root Causes
1. **Resurrection Bug in Legacy Frontend Fallbacks (`parsed.length > 0`):**
   - [patientApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/patientApi.ts), [echoReportApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/echoReportApi.ts), [clinicalApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/clinicalApi.ts), [masterApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/masterApi.ts), and [hospitalApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/hospitalApi.ts) checked `if (Array.isArray(parsed) && parsed.length > 0)`. Deleting the final record (`[]`) caused the helper to fall through and re-fetch `/data/*.json` or `INITIAL_FALLBACK_REPORTS`, repopulating deleted data.
2. **Stale `localStorage` & Unconditional Fallback on Backend Errors:**
   - `deletePatient()` did not remove entries from `mixu_patients` in `localStorage`, and `accountsApi.ts`, `echoReportApi.ts`, `clinicalApi.ts`, `masterApi.ts`, and `hospitalApi.ts` silently returned stale `localStorage` / `/data/*.json` whenever connected backend requests returned empty or non-200 responses.
3. **Bundled Sample Operational JSONs in `frontend/public/data/`:**
   - `frontend/public/data/` held sample `patients.json`, `bills.json`, `echo_reports.json`, `admissions.json`, `investigations.json`, etc., which Vite copied into `dist/data/`.
4. **Backend Sample Seeds & Unfiltered `PatientJSONStorage`:**
   - Operational repositories in [repositories.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/repositories.py) (`PatientVisitRepository`, `IndoorAdmissionRepository`, `DepositRepository`, `DrVisitProcedureRepository`, `OtEntryRepository`, `InvestigationRepository`, `CertificateRepository`) had hardcoded sample `seed = [...]` records.
   - [storage.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/storage.py) `get_all()` did not filter out archived (`is_active = False`) patients.

## Applied Fixes
- Added `isOfflineDemoMode()` and `clearOperationalBrowserCaches()` in [apiConfig.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/apiConfig.ts); live backend mode clears stale browser caches at startup and on logout ([authApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/authApi.ts)) and never falls back to `/data/*.json` or `INITIAL_FALLBACK_REPORTS`.
- Removed `FALLBACK_ADMISSIONS` (`TestBillPatient`, `TestBanner`, `Nikhil Subhash Roy`) and `FALLBACK_DOCTORS` from [DrVisitProcedure.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx).
- Replaced static fake metrics (`148+`, `99.4%`) on [Login.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/Login/Login.tsx) with honest capability labels (`OPD / IPD`, `RBAC`).
- Removed silent `localStorage`/hardcoded fallback in live backend mode across `getRoles`, `saveRole`, `deleteRole`, `getUsers`, `saveUser`, `deleteUser`, and `getDemoRequests` in [authApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/authApi.ts).
- Fixed `Array.isArray(parsed)` checks so empty arrays `[]` remain `[]` in offline mode.
- Sanitized operational JSON files in `frontend/public/data/` to empty collections and cleared operational `seed` arrays in `repositories.py`.
- Added `active_only=True` filtering and `archive()` to `storage.py`, plus referential delete rules in [views.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/views.py).
