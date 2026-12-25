# 12. Data Integrity & JSON Storage Audit (`backend/data/`)

## 1. Classification of All 32 JSON Files

### Group A — Operational / Transactional Data (16 Files — Must Start Empty on Fresh Hospital Install)

| File | Storage Module | Current Dev Record Count | Expected Schema Wrapper | Fresh Install Status (`electron/main.cjs`) |
|---|---|---|---|---|
| `patients.json` | `storage.py` | 58 | `{"patients": []}` | Clean empty object |
| `bills.json` | `bill_storage.py` | 26 | `{"bills": []}` | Clean empty object |
| `echo_reports.json` | `echo_report_storage.py` | 12 | `{"echo_reports": []}` | Clean empty object |
| `admissions.json` | `repositories.py` (`BaseJSONRepository`) | 40 | `{"admissions": []}` / `[]` | Clean `[]` (compatible via `DAT-01`) |
| `patient_visits.json` | `repositories.py` | 66 | `{"visits": []}` / `[]` | Clean `[]` |
| `deposits.json` | `repositories.py` | 18 | `{"deposits": []}` / `[]` | Clean `[]` |
| `discharges.json` | `repositories.py` | 38 | `{"discharges": []}` / `[]` | Clean `[]` |
| `investigations.json` | `repositories.py` | 56 | `{"investigations": []}` / `[]` | Clean `[]` |
| `certificates.json` | `repositories.py` | 46 | `{"certificates": []}` / `[]` | Clean `[]` |
| `dr_visits_procedures.json` | `repositories.py` | 22 | `{"entries": []}` / `[]` | Clean `[]` |
| `ot_entries.json` | `repositories.py` | 12 | `{"entries": []}` / `[]` | Clean `[]` |
| `audit_logs.json` | `auth_views.py` | 128 | `[]` | Clean `[]` |
| `demo_requests.json` | `auth_views.py` | 20 | `[]` | Clean `[]` |
| `users.json` | `auth_views.py` | 3 | `[]` | Clean `[]` (triggers First-Time Setup) |
| `doctors.json` | `doctor_storage.py` | 12 | `{"doctors": []}` | **Bug:** initialized as `[]` instead of `{"doctors": []}` |
| `contacts.json` | `repositories.py` | 6 | `{"contacts": []}` / `[]` | Clean `[]` |

### Group B — System Configuration & Master Templates (16 Files — Seeded Defaults on New Install)
`roles.json` (5), `departments.json` (43), `room_types.json` (5), `beds.json` (24), `charge_master.json` (8), `opd_charges.json` (12), `opd_profiles.json` (5), `visiting_types.json` (5), `visit_procedure_headers.json` (8), `operation_groups.json` (5), `medicines.json` (35), `prescription_templates.json` (2), `report_templates.json` (5), `advices.json` (4), `short_forms.json` (8), `insurance_companies.json` (5).  
*Note:* On fresh install, `beds.json` should ensure all beds start with `status: "Vacant"` rather than carrying over any occupied flags from dev defaults.

---

## 2. Live Referential Integrity & Primary-Key Audit (`backend/data/`)

| Check | Result | Detail |
|---|---|---|
| Patient UHID Uniqueness | **PASS** | `58 / 58` unique UHIDs |
| Orphan UHIDs in `bills`, `admissions`, `discharges`, `deposits`, `patient_visits`, `echo_reports`, `investigations` | **PASS (0 Orphans)** | Every record across all 7 operational files maps to a valid patient UHID |
| Primary `id` Uniqueness (`patients`, `bills`, `admissions`, `discharges`, `investigations`, `deposits`, `certificates`, `echo_reports`) | **PASS** | `100%` unique `id` keys |
| Secondary Field Consistency (`billNo`, `admission_no`) | **WARN** | Only `1/26` bills populates `billNo` (others use `id`/`invoice_no`); `0/40` admissions populate `admission_no` |
| Bed Occupancy Parity (`beds.json` vs active `admissions.json`) | **PASS** | `8` beds marked `Occupied` == `8` active admissions (`diff = set()`) |
| Corrupted JSON Handling (`DAT-02`) | **PASS** | Raises `StorageError` without silently overwriting corrupted data |
| Concurrent Writes (`CON-01`: 10 threads × 5 creates) | **PASS** | `50 / 50` patients persisted with `50` unique UHIDs and `0` errors under `InterProcessFileLock` |
