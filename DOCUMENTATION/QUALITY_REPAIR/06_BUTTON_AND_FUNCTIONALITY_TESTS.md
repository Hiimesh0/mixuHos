# 06. Button, Form & Functionality Test Summary

Verified across Django API tests (65 cases) and headless Chrome Selenium E2E (`e2e_browser_selenium_v105.py` + `e2e_quality_repair_ui.py`):
- **Login & First-Time Setup:** Setup validation, admin creation, credential login, sign-out token revocation, `<ProtectedRoute>` redirect to `#/login` (**PASS**).
- **Patient Registration (`PatientRegistration.tsx`):** Removed duplicate header `New Registration` button; verified `Save & New` present inside `GlobalBottomActionBar`; verified Save, Edit Lock, Cancel, and empty-state consistency (**PASS**).
- **Appointments Queue (`AppointmentsQueue.tsx`):** Converted Consultant Doctor selector to `<input list="appt-doctors-list">` + `<datalist>` so fresh installs with empty Doctor Master can book `OPD-001` cleanly (**PASS**).
- **Pharmacy Dispensing (`PharmacyDispensing.tsx`):** Verified zero-stock guard (`Available stock: 0`) on fresh catalog and live `DSP-` dispensing with atomic stock deduction (**PASS**).
- **Finance Operations (`FinanceOperations.tsx`):** Verified refund submission and role-gated approval (`Approved`) (**PASS**).
- **Enterprise P3 (`EnterpriseP3Hub.tsx`):** Verified Blood Bank unit creation (`BB-UI-01`) + cross-match `Reserve` (**PASS**).
- **System Health & Audit Logs:** Verified JSON collection inventory and `LOGIN_SUCCESS` / `INITIAL_ADMIN_SETUP` audit trail rendering (**PASS**).
