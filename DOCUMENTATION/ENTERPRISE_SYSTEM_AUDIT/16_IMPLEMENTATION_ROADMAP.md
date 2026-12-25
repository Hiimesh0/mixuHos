# 16. Enterprise Implementation Roadmap (Phased Execution Plan)

## Phase A — Critical Security & Installation Integrity (Immediate P0 Fixes)
1. **Stateful Backend Authentication & RBAC Middleware:** Store session tokens in `sessions.json` with expiry & revocation; implement `MixuTokenAuthentication` and `@require_page_permission(page_id, op)` across `views.py`, `domain_views.py`, `accounts_views.py`, and `auth_views.py`. Pass caller identity into `log_audit_event()`.
2. **Remove Client Auth Fallback & Hardcoded Secret Key:** Remove `admin`/`pass123` offline fallback in `authApi.ts` and `Login.tsx` in production builds; generate per-install `SECRET_KEY` inside `MIXU_DATA_DIR`.
3. **Centralize Frontend `API_BASE` Client:** Replace hardcoded `127.0.0.1:8000` in all 7 `frontend/src/api/*.ts` files with a shared `getApiBaseUrl()` reading `window.__MIXU_API_URL__`, so Electron dynamic port fallback works for every module.
4. **Fix Fresh-Install `doctors.json` & `beds.json` Init:** Move `doctors.json` to `OPERATIONAL_OBJECT_FILES` (`{"doctors": []}`) in `electron/main.cjs`, and reset copied `beds.json` statuses to `"Vacant"` on fresh install.
5. **Billing Boundary Validation:** Reject negative payments, discount > subtotal, and unapproved refunds on `PatientBillView` (`BND-04`).

## Phase B — Essential Role Dashboards, Starting Pages & Frontend RBAC Guards
1. Expand `ALL_PAGES` / `REGISTERED_PAGES` from `32` to all `49` active routes + add `approve` and `dispense` operations.
2. Seed the 5 missing essential roles in `roles.json` (`nurse`, `pharmacist`, `lab_technician`, `billing_cashier`, `it_admin`) and separate `hospital_admin` from `super_admin`.
3. Implement role-based `landing_route`, filtered sidebar navigation, and `<ProtectedRoute>` guards with an Access Denied view in `App.tsx`.
4. Build Role Dashboards: **Hospital Admin Dashboard**, **Doctor Dashboard ("My Patients")**, **Nursing Station**, **Lab Dashboard**, **Pharmacy Dashboard**, and **Audit Log Viewer UI**.

## Phase C — Missing Core Hospital Workflows
1. **Appointments & OPD Token Queue (`/appointments`):** Slot booking → Reception check-in → Token call → Doctor Consultation queue.
2. **Pharmacy Dispensing & Inventory (`/pharmacy-dispensing`, `/pharmacy-inventory`):** Link Doctor Rx to Pharmacist queue, enforce batch/expiry FEFO deduction, generate pharmacy bills.
3. **Laboratory Lifecycle (`/lab-queue`):** Order → Sample Collection (barcode) → Result Entry → Pathologist Verification lock → Doctor/Patient view.
4. **Nursing Station & Discharge Gate:** Vitals trend, MAR execution, Shift Handover, and mandatory Medical + Billing clearance on discharge.

## Phase D — Finance Controls & Department Workflows
1. Expense & Petty Cash Ledger (`/expenses`), Refund Approval Workflow (`/refund-approvals`), Shift Cash Day Closing (`/day-closing`), and TPA / Insurance Pre-Auth Claims (`/tpa-claims`).

## Phase E — Database Migration & Enterprise Scale
1. Migrate JSON repositories to **PostgreSQL** (`models.py` matching existing UHID/IPD/Ledger schemas) once hospital records grow past `25k–50k` or deploy multi-counter concurrent LAN access.
2. Add encrypted automated daily backups and IT System Health UI (`/system-admin`).

## Phase F — Automated Testing & Multi-Environment Desktop Validation
1. Add backend RBAC negative tests (`401`/`403` assertions on all endpoints) to `tests.py`.
2. Execute full Playwright / Chrome DevTools E2E suite across all roles + clean Windows VM installation & upgrade tests on `MixuHospital-Setup.exe`.
