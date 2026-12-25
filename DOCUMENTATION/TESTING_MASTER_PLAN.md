# Mixu Hospital Management System — Testing Master Plan

## 1. Test Environment Rules
- All automated tests run against an **isolated temporary `MIXU_DATA_DIR`** (`tempfile.mkdtemp`) seeded only with clean system config (`roles.json`, `beds.json`, `departments.json`, `medicines.json`).
- **Never** run destructive tests against `backend/data/` or live hospital data.

## 2. Test Suites by Phase
- **Phase 1 (Existing System Repair):**
  - `T1-01`: Auth & RBAC (`401` unauthenticated, `403` unauthorized role, `200`/`201` authorized).
  - `T1-02`: Patient delete guard (`409` / `400` when patient has active admission or unpaid bill; `200` when clean).
  - `T1-03`: Atomic Admission + Bed Allocation (double-admitting two patients to same bed rejects second with `400` and leaves bed assigned to first).
  - `T1-04`: Pharmacy Dispense negative-stock guard (dispensing more than available stock rejects with `400`; valid dispense deducts stock accurately).
  - `T1-05`: EchoReport create, finalize, and Print Preview compatibility.
  - `T1-06`: Audit trail records `POST`/`PUT`/`DELETE` mutations from `domain_views.py`.
- **Phase 2 (Clinical Workflows):**
  - `T2-01`: Doctor Rx -> Pharmacy Queue -> Partial/Full Dispense -> FEFO Batch Deduction -> Idempotent Accounts Entry.
  - `T2-02`: Doctor Investigation Order -> Sample Collection -> Lab Result Entry -> Abnormal Flag -> Verification -> Doctor Review.
  - `T2-03`: Supplier -> PO -> GRN -> Batch Stock Inward -> Purchase Return.
  - `T2-04`: IPD Admit -> Bed Transfer -> Dr Visit + Pharmacy + Lab + OT -> Running Bill -> Clearance -> Discharge -> Bed Release.
- **Phase 3 (New Modules):**
  - API + UI + Permission tests for Emergency, Radiology, OT Scheduling, Medical Records, Insurance/TPA, and Sub-store Management.
