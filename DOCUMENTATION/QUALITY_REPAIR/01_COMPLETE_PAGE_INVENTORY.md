# 01. Complete Page & Route Inventory

All active application routes and role permissions are registered centrally in [auth_views.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/auth_views.py) (`REGISTERED_PAGES`, 60 pages) and routed in [App.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/App.tsx) behind `<ProtectedRoute pageId="...">`.

| Category | Key Routes | Permissions & Guards | Authoritative API |
|---|---|---|---|
| **Authentication** | `/login` | Public entry; initial setup when `users.json` is empty | `/api/auth/login/`, `/api/auth/initial-setup/`, `/api/auth/logout/` |
| **Role Dashboards** | `/hospital-dashboard`, `/doctor-dashboard` | `hospital_dashboard`, `doctor_dashboard` | `/api/accounts/summary/`, `/api/appointments/`, `/api/admissions/` |
| **Patient & OPD** | `/patient-registration`, `/all-patient-history`, `/patient-past-info`, `/appointments`, `/opd-billing`, `/bill-preview` | `patient_registration`, `all_patient_history`, `patient_past_info`, `appointments`, `opd_billing` | `/api/patients/`, `/api/appointments/`, `/api/patients/<uhid>/bills/` |
| **Clinical & Lab** | `/echo-report`, `/lab-queue`, `/investigation-ordered`, `/today-report-dashboard`, `/medical-certificate`, `/mlc-certificate`, `/death-certificate` | `echo_report`, `lab_queue`, `investigation_ordered`, `today_reports`, certificates | `/api/echo-reports/`, `/api/investigations/`, `/api/certificates/` |
| **IPD & Nursing** | `/indoor-register`, `/room-status`, `/deposit-entry`, `/part-payment`, `/dr-visit-procedure`, `/ot-entry`, `/discharge-card`, `/inpatient-bill`, `/inpatient-receipt`, `/nursing-station` | IPD & nursing page IDs | `/api/admissions/`, `/api/beds/`, `/api/deposits/`, `/api/discharges/`, `/api/nursing-tasks/` |
| **Pharmacy & Finance** | `/pharmacy-dispensing`, `/medicine-master`, `/accounts-dashboard`, `/finance-operations` | `pharmacy_dispensing`, `medicine_master`, `accounts_dashboard`, `finance_operations` | `/api/pharmacy/dispense/`, `/api/medicines/`, `/api/accounts/*`, `/api/refund-requests/`, `/api/expenses/`, `/api/cashier-closings/`, `/api/tpa-claims/` |
| **Admin, Masters & P3** | `/doctor-master`, `/roles-permissions`, `/user-management`, `/demo-requests-admin`, `/audit-logs`, `/system-health`, `/enterprise-p3`, master pages | Admin/master page IDs | `/api/doctors/`, `/api/roles/`, `/api/users/`, `/api/audit-logs/`, `/api/system/*`, `/api/branches/`, `/api/blood-bank/`, `/api/fhir/Patient/<uhid>/` |
