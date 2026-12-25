# 06. Complete Backend API Mapping

`backend/patients/urls.py` exposes **103 unique API routes** under `/api/` (`hospital_backend/urls.py`), each with trailing-slash and `-noslash` bindings.

## 1. Public Endpoints (`PUBLIC_ENDPOINTS` in `security.py`)
| Method | Endpoint | View Class (`file`) | Auth / Perm | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health/` | `HealthCheckView` (`views.py`) | Public | Service readiness & `MIXU_DATA_DIR` check |
| `GET` | `/api/auth/setup-status/` | `InitialSetupStatusView` (`auth_views.py`) | Public | Checks if `users.json` is empty |
| `POST` | `/api/auth/initial-setup/` | `InitialSetupCreateView` (`auth_views.py`) | Public (only when 0 users exist) | Creates first `super_admin` |
| `POST` | `/api/auth/login/` | `AuthLoginView` (`auth_views.py`) | Public | Validates credentials, issues 24h bearer token |

## 2. Authenticated Session & RBAC Admin Endpoints (`auth_views.py`)
| Methods | Endpoint | View Class | Permission |
|---|---|---|---|
| `GET` | `/api/auth/me/` | `AuthMeView` | Any authenticated user |
| `POST` | `/api/auth/logout/` | `AuthLogoutView` | Any authenticated user (revokes token) |
| `GET, POST` | `/api/roles/`, `/api/auth/roles/` | `RolesListView` | `roles_permissions` (`view` / `create`) |
| `GET, PUT, DELETE` | `/api/roles/<role_id>/` | `RoleDetailView` | `roles_permissions` |
| `GET, POST` | `/api/users/`, `/api/auth/users/` | `UsersListView` | `user_management` (`hospital_admin` cannot assign `super_admin`) |
| `GET, PUT, DELETE` | `/api/users/<user_id>/` | `UserDetailView` | `user_management` (blocks deleting last active `super_admin`) |
| `GET, POST` | `/api/demo-requests/` | `DemoRequestsView` | `demo_requests` |
| `POST` | `/api/demo-requests/<enquiry_id>/<action>/` | `DemoRequestActionView` | `demo_requests` (`approve` / `reject`) |
| `GET` | `/api/audit-logs/` | `AuditLogsListView` | `audit_logs` (`view`) |

## 3. Patient, Billing, Echo & Master Views (`views.py`)
| Methods | Endpoint | View Class | Data Entity |
|---|---|---|---|
| `GET, POST` | `/api/patients/` | `PatientListCreateView` | `patients.json` |
| `GET, PUT, PATCH, DELETE` | `/api/patients/<patient_id>/` | `PatientDetailView` | `patients.json` (hard delete or archive + 409 on active IPD) |
| `GET` | `/api/patients/reports-summary/` | `PatientReportsSummaryView` | Echo + Investigations + Discharges + Certificates index |
| `GET` | `/api/patients/<patient_id>/reports/` | `PatientReportsView` | Patient-linked clinical report list |
| `GET` | `/api/patients/<patient_id>/sticker.pdf`, `sticker/` | `PatientStickerPdfView` | ReportLab barcode PDF (`print` perm) |
| `GET, POST` | `/api/patients/<patient_id>/bill/` | `PatientBillView` | `bills.json` (validates discount <= subtotal, payment >= 0) |
| `GET` | `/api/patients/<patient_id>/bill.pdf`, `bill/pdf/` | `PatientBillPdfView` | ReportLab A4 invoice PDF (`print` perm) |
| `GET, POST` | `/api/bills/` | `BillsListView` | `bills.json` |
| `GET, POST` | `/api/patients/<patient_id>/visits/` | `PatientVisitsView` | `patient_visits.json` (`domain_views.py`) |
| `GET, PUT` | `/api/hospital/config/` | `HospitalConfigView` | `hospital_config.py` |
| `GET` | `/api/charges/` | `ChargeMasterView` | `charge_master.json` |
| `GET, POST` / `GET, PUT, DELETE` | `/api/doctors/`, `/api/doctors/<doctor_id>/` | `DoctorListCreateView`, `DoctorDetailView` | `doctors.json` |
| `GET, POST` / `GET, PUT, DELETE` | `/api/medicines/`, `/api/medicines/<medicine_id>/` | `MedicineListCreateView`, `MedicineDetailView` | `medicines.json` |
| `GET, POST` / `GET, PUT, DELETE` | `/api/report-templates/`, `/api/report-templates/<template_id>/` | `ReportTemplateListCreateView`, `ReportTemplateDetailView` | `report_templates.json` |
| `GET, POST` / `GET, PUT, DELETE` / `POST` | `/api/echo-reports/`, `/api/echo-reports/<id>/`, `.../finalize/` | `EchoReportListCreateView`, `EchoReportDetailView`, `EchoReportFinalizeView` | `echo_reports.json` |

## 4. Domain Repositories, Workflows, Accounts & P3 Endpoints (`domain_views.py`, `accounts_views.py`)
| Methods | Endpoint | View Class | Entity / Action |
|---|---|---|---|
| `GET, POST` / `GET, PUT, PATCH, DELETE` | `/api/departments/`, `/room-types/`, `/beds/`, `/operation-groups/`, `/insurance-companies/`, `/visiting-types/`, `/short-forms/`, `/advices/`, `/contacts/`, `/prescription-templates/`, `/opd-charges/`, `/opd-profiles/`, `/visit-procedure-headers/` (+ `/<pk>/`) | `GenericRepositoryListCreateView` / `DetailView` | Respective master JSON collections |
| `POST` | `/api/beds/<bed_number>/allocate/`, `.../release/` | `BedAllocateView`, `BedReleaseView` | `beds.json` occupancy state |
| `GET, POST` / `GET, PUT, DELETE` | `/api/admissions/`, `/discharges/`, `/deposits/`, `/dr-visits-procedures/`, `/ot-entries/`, `/investigations/`, `/certificates/` (+ `/<pk>/`) | Domain ListCreate / Detail views | IPD & clinical JSON collections |
| `GET, POST` / `GET, PUT, DELETE` | `/api/appointments/`, `/api/appointments/<pk>/` | `AppointmentListCreateView`, `AppointmentDetailView` | `appointments.json` (`OPD-###` tokens) |
| `GET, POST` | `/api/pharmacy/dispense/` | `PharmacyDispenseListCreateView` | `pharmacy_dispenses.json` + atomic `medicines.json` stock deduction |
| `GET, POST` / `GET, PUT, DELETE` | `/api/nursing-tasks/`, `/api/nursing-tasks/<pk>/` | `NursingTaskListCreateView`, `NursingTaskDetailView` | `nursing_tasks.json` |
| `GET, POST` / `POST` | `/api/refund-requests/`, `/api/refund-requests/<pk>/<action>/` | `RefundRequestListCreateView`, `RefundRequestActionView` | `refund_requests.json` (`approve` / `reject` permission gated) |
| `GET, POST` / `GET, PUT, DELETE` | `/api/expenses/`, `/api/cashier-closings/`, `/api/tpa-claims/` (+ `/<pk>/`) | Finance ListCreate / Detail views | `expenses.json`, `cashier_closings.json`, `tpa_claims.json` |
| `GET` | `/api/accounts/summary/`, `/api/accounts/transactions/`, `/api/accounts/export/` | `AccountsSummaryView`, `AccountsTransactionsView`, `AccountsExportView` | Real-time aggregated financial metrics & exports |
| `GET` | `/api/system/health-summary/`, `/api/system/backup/` | `SystemHealthBackupView` | JSON file inventory + sanitized `.zip` download |
| `GET, POST` / `GET, PUT, DELETE` | `/api/branches/`, `/api/branches/<pk>/` | `BranchListCreateView`, `BranchDetailView` | `branches.json` |
| `GET, POST` / `GET, PUT, DELETE` / `POST` | `/api/blood-bank/`, `/api/blood-bank/<pk>/`, `.../reserve|issue/` | `BloodBankListCreateView`, `DetailView`, `ActionView` | `blood_bank.json` |
| `GET` | `/api/fhir/Patient/<patient_id>/` | `FhirPatientBundleView` | HL7 FHIR R4 JSON `Bundle` export |
