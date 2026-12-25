# 05. Delete & Empty-State Verification

## Automated Backend Tests (`QualityRepairACIDAndConcurrencyTests`)
- `test_patient_delete_empty_state_and_referential_rules` (**PASS**):
  1. Clean patient deleted -> `action="deleted"`, `GET /api/patients/` returns `count: 0`, fresh `PatientJSONStorage` restart returns `[]`.
  2. Billed patient deleted -> `action="archived"`, hidden from `GET /api/patients/` (`count: 0`), billing record preserved (`len == 1`).
  3. Actively admitted patient deleted -> rejected with `HTTP 409 Conflict`.

## Live Browser Selenium Empty-State Tests (`e2e_quality_repair_ui.py`)
- `QR_UI_DELETE_AND_EMPTY_STATE_OK` (**PASS**): Registered synthetic patient via authenticated API, confirmed UHID rendered in `#/all-patient-history`, deleted via `DELETE /api/patients/<uhid>/`, refreshed browser -> deleted UHID stayed absent (`0` resurrection).
- `QR_UI_ECHO_EMPTY_STATE_OK` (**PASS**): Verified `#/echo-report` displays clean empty state without hardcoded `INITIAL_FALLBACK_REPORTS` (`Rameshbhai`/`Sureshbhai` absent).
- Confirmed fresh-install Electron startup (`verify_electron_startup.py`) initializes `users.json = []`, `patients.json = {"patients": []}`.
