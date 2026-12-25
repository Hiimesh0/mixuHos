# 12. Missing and Unverified Information

## 1. Verified Implemented Functionality
- Stateful token auth (`sessions.json`), 10 seeded roles + custom roles, `<ProtectedRoute>` + `MixuDefaultPermission` (`401`/`403` enforcement).
- Clean fresh-install initialization (`users.json = []`, `patients.json = {"patients": []}`, `doctors.json = {"doctors": []}`, Vacant beds).
- Patient registration, UHID generation, search/filtering, referential delete/archive/409 protection, OPD/IPD billing + ReportLab PDFs, 2D Echo reports, Lab queue, Nursing station, Pharmacy stock-deducting dispense, Finance Operations, Accounts exports, Sanitized ZIP backup, Branches, Blood Bank, HL7 FHIR R4 export, and SQL ORM migration (`migrate_json_to_db`).

## 2. Partially Implemented Functionality
- **Doctor Prescription → Pharmacy Queue:** Visit prescriptions save to `patient_visits.json`, but `/pharmacy-dispensing` selects medicines manually from `medicines.json` rather than loading an unfulfilled doctor prescription queue.
- **Pharmacy Revenue in Accounts Summary:** `accounts_views.py` aggregates `bills.json` and `deposits.json`, but does not include standalone cash sales from `pharmacy_dispenses.json`.
- **Discharge Billing Gate:** `DischargeRepository.process_discharge()` frees the bed and marks the admission `Discharged` without checking for unpaid `dueAmount` in `bills.json`.
- **Clinical Notes Template Page:** `/clinical-notes-template` routes to the shared `<PatientHistory />` component rather than a dedicated template CRUD screen.
- **Relational Integrity in JSON Mode:** Cross-entity references rely on normalized string `uhid` / `ipd_no` / `medicine_id` checks in repository methods rather than database-level foreign key constraints (unless running ORM mode).

## 3. Missing Functionality (Not Implemented)
- **Inventory Procurement & Expiry Controls:** No Supplier Master, Purchase Order, Goods Receipt Note (GRN), Pharmacy Return, or batch-level FEFO expiry deduction.
- **Multi-PC Concurrent Desktop Sync:** Local desktop Electron installations store data per machine in `%APPDATA%`; multi-counter concurrent hospital operation requires hosting Django with `MIXU_DB_ENGINE=postgresql`.
- **HL7 v2 / Bi-Directional Device LIS/PACS Interfaces:** Only read-only HL7 FHIR R4 `Bundle` JSON export (`GET /api/fhir/Patient/<uhid>/`) exists.

## 4. Unverified in Live Target Environments
- **Live PostgreSQL Server (`MIXU_DB_ENGINE=postgresql`):** Schema and `transaction.atomic()` were tested on SQLite; live PostgreSQL server connection remains environment-dependent.
- **Interactive NSIS Setup Wizard & Signed Binaries:** Verified via unpacked Electron launch + automated tests; interactive GUI installer click-through on a separate clean Windows host and EV/OV code signing remain release-stage steps.

## 5. Recommended Future Architecture
1. Add a `prescriptions` queue table/collection bridging `/patient-history` (`doctor`) to `/pharmacy-dispensing` (`pharmacist`).
2. Roll `pharmacy_dispenses` cash/UPI receipts into `AccountsSummaryView` or automatically issue a bill entry in `bills.json`.
3. Enforce billing clearance check (or explicit admin override) before `DischargeRepository.process_discharge()` completes discharge.
4. For multi-terminal hospital deployments, deploy Django + PostgreSQL (`MIXU_DB_ENGINE=postgresql`) on a central hospital server/LAN and point desktop/web clients to it via `VITE_API_URL`.
