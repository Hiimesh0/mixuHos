# 03. Role and Permission Inventory

Defined in `backend/patients/auth_views.py` (`REGISTERED_PAGES`, 60 pages) and seeded via `frontend/build-resources/default-config/roles.json` (10 default roles). Custom roles can be created via `/roles` (`POST /api/roles/`).

## 1. Permission Operations
Each page permission object contains boolean flags:
- `access`, `view`, `create`, `edit`, `delete`, `print`, `export` (plus `approve` on `finance_operations` / `demo_requests` and `dispense` on `pharmacy_dispensing` / `medicine_master`).

## 2. Default Roles Matrix
| Role ID | Role Name | Starting Route (`landing_route`) | Accessible Scope | Key Restrictions (Backend Enforced) |
|---|---|---|---|---|
| `super_admin` | Super Admin | `/hospital-dashboard` | All 60 pages (`access=true`, all ops `true`) | Last active `super_admin` cannot be deleted/deactivated (`auth_views.py`) |
| `hospital_admin` | Hospital Administrator | `/hospital-dashboard` | 59 pages (all operational, clinical overview, finance, user mgmt, audit logs, P3) | Blocked from `roles_permissions` (`/api/roles/` returns `403` and cannot assign `super_admin` role) |
| `doctor` | Consultant Doctor | `/doctor-dashboard` | 18 pages (`doctor_dashboard`, `appointments`, `patient_registration`, `all_patient_history`, `patient_history`, `patient_past_info`, `indoor_register`, `indoor_summary`, `nursing_station`, `dr_visit_procedure`, `discharge_card`, `ot_entry`, `investigation_ordered`, `echo_report`, `report_template`, certificates) | Denied billing, pharmacy dispense, admin, roles, users, accounts (`403`) |
| `receptionist` | Receptionist / Front Desk | `/patient-registration` | 11 pages (`appointments`, `patient_registration`, `all_patient_history`, `patient_registration_list`, `indoor_register`, `billing`, `bill_preview`, `room_status`, `bed_master`, `contact_list`, `intercomm_display`) | Denied clinical notes/echo/lab verification, pharmacy dispense, finance approvals, admin (`403`) |
| `nurse` | Staff Nurse / Ward Nurse | `/nursing-station` | 10 pages (`patient_history`, `patient_past_info`, `indoor_register`, `indoor_summary`, `indoor_option`, `nursing_station`, `dr_visit_procedure`, `discharge_card`, `room_status`, `investigation_ordered`) | Denied billing/refunds, pharmacy dispense, user/role admin (`403`) |
| `pharmacist` | Pharmacist | `/pharmacy-dispensing` | 6 pages (`patient_history`, `patient_past_info`, `billing`, `pharmacy_dispensing`, `medicine_master`, `standard_prescription_master`) | Denied appointments, admissions, lab verify, accounts, admin (`403`) |
| `lab_technician` | Lab / Diagnostic Technician | `/lab-queue` | 7 pages (`dashboard`, `all_patient_history`, `patient_past_info`, `lab_queue`, `investigation_ordered`, `echo_report`, `report_template`) | Denied billing, pharmacy, admissions, admin (`403`) |
| `billing_cashier` | Billing Executive / Cashier | `/billing` | 9 pages (`patient_registration`, `inpatient_bill`, `billing`, `bill_preview`, `deposit_entry`, `inpatient_receipt`, `part_payment`, `room_charges`, `finance_operations`) | Can submit refund requests, **denied** `approve` on `/api/refund-requests/<id>/approve/` (`403`) |
| `accountant` | Hospital Accountant | `/accounts` | 10 pages (`hospital_dashboard`, `inpatient_bill`, `billing`, `bill_preview`, `deposit_entry`, `inpatient_receipt`, `part_payment`, `room_charges`, `accounts`, `finance_operations`) | Granted `approve` on refund requests; denied clinical/admin edits (`403`) |
| `it_admin` | IT / System Administrator | `/users` | 9 pages (`hospital_dashboard`, `contact_list`, `intercomm_display`, `roles_permissions`, `user_management`, `demo_requests`, `audit_logs`, `system_health`, `enterprise_p3`) | Denied patient clinical/billing records (`403`) |

## 3. Enforcement Layers
- **Frontend:** `NavigationBar` filters `NAVIGATION_TREE` with `authApi.hasPermission(leaf.pageId, 'access')`; `<ProtectedRoute pageId="...">` renders `<AccessDenied />` when unauthorized.
- **Backend (`security.py`):** `REST_FRAMEWORK` sets `DEFAULT_AUTHENTICATION_CLASSES = [MixuTokenAuthentication]` and `DEFAULT_PERMISSION_CLASSES = [MixuDefaultPermission]`. Every view class (except `PUBLIC_ENDPOINTS`: `HealthCheckView`, `InitialSetupStatusView`, `InitialSetupCreateView`, `AuthLoginView`) requires a valid non-revoked bearer token and passes `VIEW_ACCESS_RULES` for the HTTP method's mapped operation (`GET→view`, `POST→create`, `PUT/PATCH→edit`, `DELETE→delete`, plus `print`, `export`, `approve`, `dispense`). Unmapped views fail closed unless `super_admin`.
