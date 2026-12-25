# 10. Dashboard and Report Data Sources

All live dashboard KPIs and financial reports compute from persistent JSON repositories (no hardcoded sample numbers remain in production code).

| Page / Dashboard | Widget / Metric | API Endpoint | Backend Computation / Data Source | Filters | Dynamic? |
|---|---|---|---|---|---|
| Hospital Dashboard (`/hospital-dashboard`) | Gross Revenue, Collections, Pending Dues | `GET /api/accounts/summary/?period=...` | Sums `bills.json` (`totalAmount`, `amountReceived`, `dueAmount`) + `deposits.json` | `today`, `month`, `all` | **Dynamic** |
| Hospital Dashboard (`/hospital-dashboard`) | Today's OPD Appointments | `GET /api/appointments/?appointment_date=...` | Count of `appointments.json` matching IST date | IST date | **Dynamic** |
| Hospital Dashboard (`/hospital-dashboard`) | Active IPD & Bed Occupancy | `GET /api/admissions/?status=Admitted`, `GET /api/beds/` | Counts `Admitted` records & `Occupied` vs `Vacant` beds | `status=Admitted` | **Dynamic** |
| Doctor Workbench (`/doctor-dashboard`) | OPD Queue, Active Inpatients, Pending Labs | `GET /api/appointments/`, `/api/admissions/`, `/api/investigations/` | Filters today's appointments, admitted patients, and unverified lab orders (`!== Verified && !== Completed`) | IST date, `Admitted` | **Dynamic** |
| Accounts Dashboard (`/accounts`) | Financial Overview, Daily Trend, Payment Split, Bed Occupancy | `GET /api/accounts/summary/`, `/api/accounts/transactions/` | `accounts_views.py` aggregates `bills.json`, `deposits.json`, `admissions.json`, `beds.json`, `patients.json` | `today`, `yesterday`, `last_7_days`, `last_30_days`, `this_month`, `previous_month`, `this_year`, `all`, `custom` | **Dynamic** |
| Accounts Export Modal | Financial PDF, Excel (`.xlsx`/`.xls`), CSV | `GET /api/accounts/export/` + client `AccountsExportModal.tsx` | Generates formatted financial ledger from `accounts/transactions/` | Period + search + type | **Dynamic** |
| Today Report Dashboard (`/today-report-dashboard`) | Investigations & Echo Status Summary | `GET /api/investigations/`, `GET /api/echo-reports/` | Lists diagnostic orders & Echo reports with `ALL` / `PENDING` filter | `ALL` / `PENDING` | **Dynamic** |
| Patient Registration (`/patient-registration`) | Today's Patients Counter & List | `GET /api/patients/` | Filters active `patients.json` by `Asia/Kolkata` registration date | IST date | **Dynamic** |
| System Health (`/system-health`) | Collection Counts, Bytes & ZIP Backup | `GET /api/system/health-summary/`, `/api/system/backup/` | Scans JSON files in `MIXU_DATA_DIR`, counts active records, strips credentials/tokens in `.zip` | None | **Dynamic** |
| Audit Logs (`/audit-logs`) | Security Events & CSV Export | `GET /api/audit-logs/` | Reads `audit_logs.json` in reverse chronological order | Search + module filter | **Dynamic** |
