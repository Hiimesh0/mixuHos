# 12. Regression & Scale Test Results

## Automated Django Test Suite (`python manage.py test patients --verbosity=2`)
- **Result:** `Ran 65 tests in 21.960s — OK` (`0` failures, `0` errors, `0` skipped).
- Covers P0 RBAC/Security, P1 clinical workflows, P2 finance/backup, P3 Multi-Branch/Blood Bank/FHIR/SQL migration, and `QualityRepairACIDAndConcurrencyTests` (5 tests).

## Headless Chrome Selenium Verification (`e2e_quality_repair_ui.py`)
- **Result:** `ALL_QUALITY_REPAIR_SELENIUM_CHECKS_PASSED` (`16s`, `SEVERE_CONSOLE_ERRORS: 0`).
- Verified `QR_UI_LOGIN_OK`, `QR_UI_NO_DUPLICATE_BUTTON_AND_SAVE_NEW_OK`, `QR_UI_DELETE_AND_EMPTY_STATE_OK`, `QR_UI_ECHO_EMPTY_STATE_OK`, and `QR_UI_RESPONSIVE_VIEWPORTS_OK` (`1280×720`, `1440×900`, `1920×1080`).

## 100,000-Record SQLite ORM Benchmark (`scale_benchmark_quality_repair.py`)
| Record Count | Bulk Insert (ms) | Indexed UHID Lookup (ms) | Prefix Search Top-25 (ms) |
|---|---|---|---|
| 1,000 | 48.5 | 0.86 | 0.99 |
| 10,000 | 398.9 | 0.83 | 1.78 |
| 50,000 | 1,679.6 | 0.80 | 2.23 |
| 100,000 | 3,047.7 | 0.58 | 1.55 |
