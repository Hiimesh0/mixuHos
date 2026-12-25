# P2 Medium-Priority Fixes — Implementation & Verification Details (`v1.0.4`)

## 1. `ISS-P2-01` — Finance Operations (Refund Approvals, Expenses & P&L, Cashier Closing, TPA Claims) & System Health / Sanitized Backup
- **Repositories Added (`backend/patients/repositories.py`):**
  - `RefundRequestRepository` (`refund_requests.json`, prefix `RFD`): validates positive refund amount and non-empty reason; initializes `status: "Pending"`.
  - `ExpenseRepository` (`expenses.json`, prefix `EXP`): validates positive expense amount and non-empty description.
  - `CashierClosingRepository` (`cashier_closings.json`, prefix `CLS`): validates non-negative amounts and computes `expected_drawer = opening_cash + cash_collected - total_refunds` and `variance = actual_cash_counted - expected_drawer`.
  - `TPAClaimRepository` (`tpa_claims.json`, prefix `TPA`): validates patient, insurance company, and `0 <= approved_amount <= claimed_amount`.
- **Views, Routes & RBAC (`domain_views.py`, `urls.py`, `security.py`, `auth_views.py`):**
  - Registered `/api/refund-requests/`, `/api/refund-requests/<pk>/<action>/` (`MixuDefaultPermission` + view-level check enforcing `approve` authority on `finance_operations` or `accounts` — cashiers blocked with `HTTP 403`), `/api/expenses/`, `/api/cashier-closings/`, `/api/tpa-claims/`, `/api/system/health-summary/`, and `/api/system/backup/`.
  - `SystemHealthBackupView` exports an in-memory sanitized `.zip` archive excluding `sessions.json` and `.secret_key`, and stripping `password_hash` from `users.json` (requires `system_health` `export` permission).
  - Updated `ALL_PAGES` / `REGISTERED_PAGES` to **59 pages**, backfilling `finance_operations` and `system_health` into existing `roles.json` without overwriting customizations.
  - Added clean empty initializers (`refund_requests.json`, `expenses.json`, `cashier_closings.json`, `tpa_claims.json`) in `frontend/electron/main.cjs`.
- **Frontend Modules (`frontend/src/components/Enterprise/`):**
  - [FinanceOperations.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/Enterprise/FinanceOperations.tsx) (`/finance-operations`): 4-tab console for Refund Approvals, Expense Vouchers & Operating Surplus, Cashier Shift Closing, and TPA Claims.
  - [SystemHealthBackup.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/Enterprise/SystemHealthBackup.tsx) (`/system-health`): JSON collection inventory + authenticated Blob backup ZIP download.

## 2. `ISS-P2-02` — `admission_no` Field Normalization & Legacy Route Preservation
- **Fix Summary:** Updated `IndoorAdmissionRepository` (`backend/patients/repositories.py`) so `admit_patient()`, `get_all()`, and `get_by_id()` populate `admission_no` from `ipd_no` (or `id`) transparently without breaking existing data. Retained `/patient-registration-list` route cleanly inside `<ProtectedRoute pageId="patient_registration_list">`.
- **Verification Evidence:** `P2FinanceOperationsAndSystemHealthTests` (`3/3` passed inside `python manage.py test patients`), plus `V104_EXE_FULL_E2E_PASS` against packaged `mixu-backend.exe`.
