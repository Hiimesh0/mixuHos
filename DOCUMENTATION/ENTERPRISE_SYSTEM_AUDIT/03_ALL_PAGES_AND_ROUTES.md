# 03. All Pages & Routes Inventory (`frontend/src/App.tsx`)

All **49 active routes** and **4 redirect aliases** discovered in `frontend/src/App.tsx`, mapped to backend APIs, JSON storage, RBAC registration (`REGISTERED_PAGES`), and real implementation status.

| # | Page Name | Route | Module / Dept | RBAC `id` Registered? | Backend API / Storage | Status Classification |
|---|---|---|---|---|---|---|
| 1 | Login / First-Time Setup | `/login` | Auth | Implicit | `/api/auth/setup-status/`, `/api/auth/initial-setup/`, `/api/auth/login/` | **Implemented** (has client demo fallback risk) |
| 2 | Patient Registration | `/patient-registration` | OPD / Front Desk | `patient_registration` | `/api/patients/`, `/api/patients/<id>/bill/`, `/sticker.pdf` | **Implemented & Verified** (no RBAC API guard) |
| 3 | All Patient History | `/all-patient-history` | OPD / Records | `all_patient_history` | `/api/patients/`, `/api/patients/reports-summary/`, `/api/patients/<id>/reports/` | **Implemented & Verified** |
| 4 | Patient History & EMR | `/patient-history` (`/clinical-notes-template`) | Clinical | `patient_history` | `/api/patients/<id>/visits/`, `/api/prescription-templates/` | **Implemented** (shared route with template alias) |
| 5 | Patient Registration List | `/patient-registration-list` | OPD | `patient_registration_list` | `/api/patients/` | **Duplicate / Redundant** alongside `/all-patient-history` |
| 6 | Patient Past Info | `/patient-past-info` | Clinical | `patient_past_info` | `/api/patients/<id>/` + clinical/billing endpoints | **Implemented** |
| 7 | Today Report Dashboard | `/today-report-dashboard` | Diagnostics / General | `dashboard` | `/api/patients/`, `/api/echo-reports/`, `/api/investigations/` | **Partial** (not role-aware) |
| 8 | Dr. Visit & Procedure | `/dr-visit-procedure` | Clinical | `dr_visit_procedure` | `/api/dr-visits-procedures/` | **Implemented** |
| 9 | Investigation Ordered | `/investigation-ordered` | Diagnostics / Lab | `investigation_ordered` | `/api/investigations/` | **Partial** (lacks Sample Collection / Barcode / Pathologist Verify stages) |
| 10 | Echo Report | `/echo-report` | Diagnostics / Cardio | `echo_report` | `/api/echo-reports/`, `/finalize/` | **Implemented & Verified** |
| 11 | Indoor Register (Admission) | `/indoor-register` | IPD | `indoor_register` | `/api/admissions/`, `/api/beds/<bed>/allocate/` | **Implemented** |
| 12 | Room Status | `/room-status` | IPD / Nursing | `room_status` | `/api/beds/` | **Implemented** (visual board only; no Nursing MAR/Handover) |
| 13 | Room Charges | `/room-charges` | IPD / Billing | `room_charges` | `/api/room-types/`, `/api/beds/` | **Implemented** |
| 14 | OT Entry | `/ot-entry` | Surgical | `ot_entry` | `/api/ot-entries/` | **Implemented** |
| 15 | Operation Charges | `/operation-charges` | Surgical / Tariff | `operation_charges` | `/api/operation-groups/`, `/api/charges/` | **Implemented** |
| 16 | Indoor Summary Chart | `/indoor-summary` | IPD / Nursing | `indoor_summary` | `/api/admissions/`, `/api/dr-visits-procedures/` | **Partial** (no dedicated Nurse MAR / Care Tasks) |
| 17 | Indoor Option | `/indoor-option` | IPD | `indoor_option` | `/api/admissions/`, `/api/beds/` | **Partial** |
| 18 | Discharge Card | `/discharge-card` | IPD / Clinical | `discharge_card` | `/api/discharges/` | **Implemented** (no formal Medical + Billing clearance gate) |
| 19 | Accounts & Finance | `/accounts` | Finance | `accounts` | `/api/accounts/summary/`, `/transactions/`, `/export/` | **Implemented & Verified** (lacks Expense ledger / P&L / Refunds approval UI) |
| 20 | Billing | `/billing` | OPD Billing | `billing` | `/api/patients/<id>/bill/`, `/api/bills/` | **Implemented** (allows unvalidated overpayment/discount `BND-04`) |
| 21 | Bill Preview | `/bill-preview` | Billing | `bill_preview` | `/api/patients/<id>/bill/` | **Implemented** |
| 22 | Inpatient Bill | `/inpatient-bill` | IPD Billing | `inpatient_bill` | `/api/admissions/`, `/api/deposits/`, `/api/bills/` | **Implemented** |
| 23 | Inpatient Receipt | `/inpatient-receipt` | Billing / Cash | `inpatient_receipt` | `/api/deposits/`, `/api/bills/` | **Implemented** |
| 24 | Part Payment | `/part-payment` | Billing / Cash | `part_payment` | `/api/patients/<id>/bill/` | **Implemented** |
| 25 | Deposit Entry | `/deposit-entry` | IPD / Cash | `deposit_entry` | `/api/deposits/` | **Implemented** |
| 26 | Doctor Master | `/doctor-master` | Masters | `doctor_master` | `/api/doctors/` | **Implemented** |
| 27 | Medicine Master | `/medicine-master` | Masters / Pharmacy | `medicine_master` | `/api/medicines/` | **Partial** (Master catalog only; no Pharmacy Dispensing, Stock Batch/Expiry, POs) |
| 28 | Standard Prescription Master | `/standard-prescription-master` | Masters | **MISSING from `ALL_PAGES`** | `/api/prescription-templates/` | **Implemented (Unlisted in RBAC)** |
| 29 | Advice Master | `/advice-master` | Masters | **MISSING from `ALL_PAGES`** | `/api/advices/` | **Implemented (Unlisted in RBAC)** |
| 30 | Bed Master | `/bed-master` | IPD Master | `bed_master` | `/api/beds/` | **Implemented** |
| 31 | Operation Group Master | `/operation-group-master` | IPD Master | **MISSING from `ALL_PAGES`** | `/api/operation-groups/` | **Implemented (Unlisted in RBAC)** |
| 32 | Room Type Master | `/room-type-master` | IPD Master | `room_type_master` | `/api/room-types/` | **Implemented** |
| 33 | Visiting Type Master | `/visiting-type-master` | IPD Master | **MISSING from `ALL_PAGES`** | `/api/visiting-types/` | **Implemented (Unlisted in RBAC)** |
| 34 | Visit Procedure Header Master | `/visit-procedure-header-master` | IPD Master | **MISSING from `ALL_PAGES`** | `/api/visit-procedure-headers/` | **Implemented (Unlisted in RBAC)** |
| 35 | OPD Patient Category | `/opd-patient-category` | OPD Master | **MISSING from `ALL_PAGES`** | `/api/opd-categories/` | **Implemented (Unlisted in RBAC)** |
| 36 | OPD Charges Master | `/opd-charges-master` | OPD Master | **MISSING from `ALL_PAGES`** | `/api/opd-charges/` | **Implemented (Unlisted in RBAC)** |
| 37 | Department Master | `/department-master` | Masters | `department_master` | `/api/departments/` | **Implemented** |
| 38 | Insurance Company Master | `/insurance-company-master` | OPD Master / TPA | **MISSING from `ALL_PAGES`** | `/api/insurance-companies/` | **Partial** (Company list only; no TPA claims workflow) |
| 39 | OPD Charges Profile | `/opd-charges-profile` | OPD Master | **MISSING from `ALL_PAGES`** | `/api/opd-profiles/` | **Implemented (Unlisted in RBAC)** |
| 40 | Short Form Master | `/short-form-master` | Diagnostics | **MISSING from `ALL_PAGES`** | `/api/short-forms/` | **Implemented (Unlisted in RBAC)** |
| 41 | Report Template | `/report-template` | Diagnostics | `report_template` | `/api/report-templates/` | **Implemented** |
| 42 | Death Certificate | `/death-certificate` | Certificates | **MISSING from `ALL_PAGES`** | `/api/certificates/` | **Implemented (Unlisted in RBAC)** |
| 43 | Medical Certificate | `/medical-certificate` | Certificates | **MISSING from `ALL_PAGES`** | `/api/certificates/` | **Implemented (Unlisted in RBAC)** |
| 44 | MLC Certificate | `/mlc-certificate` | Certificates | **MISSING from `ALL_PAGES`** | `/api/certificates/` | **Implemented (Unlisted in RBAC)** |
| 45 | Certificate Template | `/certificate-template` | Certificates | **MISSING from `ALL_PAGES`** | `/api/certificates/` | **Implemented (Unlisted in RBAC)** |
| 46 | Contact List | `/contact-list` | Utility | **MISSING from `ALL_PAGES`** | `/api/contacts/` | **Implemented (Unlisted in RBAC)** |
| 47 | Intercomm Display | `/intercomm-display` | Utility | **MISSING from `ALL_PAGES`** | `/api/contacts/` | **Implemented (Unlisted in RBAC)** |
| 48 | Roles & Permissions | `/roles` | Administration | `roles_permissions` | `/api/roles/` | **Security Concern** (UI exists, backend API unauthenticated) |
| 49 | User Management | `/users` | Administration | `user_management` | `/api/users/` | **Security Concern** (UI exists, backend API unauthenticated) |
| 50 | Demo Leads & Approvals | `/demo-requests` | Administration | `demo_requests` | `/api/demo-requests/` | **Security Concern** (UI exists, backend API unauthenticated) |
| — | Redirect Aliases (4) | `/deposit`, `/indoor-summary-chart`, `/contacts`, `/clinical-notes-template` | Routing | — | Redirects only | **Implemented** |

**Key Audit Finding:** **18 existing routed pages** (certificates, masters, utilities) are **omitted from backend `ALL_PAGES`** (`auth_views.py`) and cannot be toggled per-role in the Roles & Permissions matrix!
