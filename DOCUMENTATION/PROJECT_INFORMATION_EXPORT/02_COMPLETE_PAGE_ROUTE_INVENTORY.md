# 02. Complete Page and Route Inventory

`frontend/src/App.tsx` defines **66 `<Route>` declarations** (`HashRouter`), of which **58 leaf items** appear in `NAVIGATION_TREE` (sidebar) and **8 routes** are redirects or direct-navigation utility pages.

## 1. Non-Sidebar Routes (Auth, Redirects & Utility Pages)
| Route | Type / Target | Auth & Permission | Purpose / Notes |
|---|---|---|---|
| `/login` | `<Login onLogin={handleLogin} />` | Public (redirects to `getLandingRouteForSession()` if authenticated) | Initial super-admin setup + credential login |
| `/` | Redirect → `authApi.getLandingRouteForSession()` | Authenticated | Role-based home landing redirect |
| `*` | Redirect → `/login` (unauth) or `getLandingRouteForSession()` (auth) | Contextual | Catch-all fallback |
| `/bill-preview` | `<ProtectedRoute pageId="bill_preview"><BillPreview /></ProtectedRoute>` | Required (`bill_preview`) | Reached from Billing / Registration `Bill` / `Print` buttons |
| `/patient-registration-list` | `<ProtectedRoute pageId="patient_registration_list"><PatientRegistrationList /></ProtectedRoute>` | Required (`patient_registration_list`) | Alternate searchable patient registration table |
| `/deposit` | `<Navigate to="/deposit-entry" replace />` | Alias redirect | Legacy path alias |
| `/indoor-summary-chart` | `<Navigate to="/indoor-summary" replace />` | Alias redirect | Legacy path alias |
| `/contacts` | `<Navigate to="/contact-list" replace />` | Alias redirect | Legacy path alias |

## 2. Sidebar Navigation Pages (`NAVIGATION_TREE` — 58 Verified Routes)
| Sidebar Group | Page Name | Route | `pageId` | Component (`frontend/src/components/...`) | Status |
|---|---|---|---|---|---|
| Role Dashboards | Hospital Dashboard | `/hospital-dashboard` | `hospital_dashboard` | `Enterprise/HospitalDashboard.tsx` | Verified |
| Role Dashboards | Doctor Workbench | `/doctor-dashboard` | `doctor_dashboard` | `Enterprise/DoctorDashboard.tsx` | Verified |
| Role Dashboards | Appointments & Queue | `/appointments` | `appointments` | `Enterprise/AppointmentsQueue.tsx` | Verified |
| Patient & OPD | Patient Registration | `/patient-registration` | `patient_registration` | `PatientRegistration/PatientRegistration.tsx` | Verified |
| Patient & OPD | All Patient History | `/all-patient-history` | `all_patient_history` | `AllPatientHistory/AllPatientHistory.tsx` | Verified |
| Patient & OPD | Patient History | `/patient-history` | `patient_history` | `PatientHistory/PatientHistory.tsx` | Verified |
| Clinical Care | Nursing Station | `/nursing-station` | `nursing_station` | `Enterprise/NursingStation.tsx` | Verified |
| Clinical Care | Pharmacy Dispensing | `/pharmacy-dispensing` | `pharmacy_dispensing` | `Enterprise/PharmacyDispensing.tsx` | Verified |
| Clinical Care | Lab Queue & Verify | `/lab-queue` | `lab_queue` | `Enterprise/LabQueue.tsx` | Verified |
| Clinical Care | Doctor Master | `/doctor-master` | `doctor_master` | `DoctorMaster/DoctorMaster.tsx` | Verified |
| Clinical Care | Medicine Master | `/medicine-master` | `medicine_master` | `MedicineMaster/MedicineMaster.tsx` | Verified |
| Clinical Care | Report Template | `/report-template` | `report_template` | `ReportTemplate/ReportTemplate.tsx` | Verified |
| Clinical Care | Echo Report | `/echo-report` | `echo_report` | `EchoReport/EchoReport.tsx` | Verified |
| Clinical Care | Patient Past Info | `/patient-past-info` | `patient_past_info` | `PatientPastInfo/PatientPastInfo.tsx` | Verified |
| Clinical Care | Dr. Visit & Procedure | `/dr-visit-procedure` | `dr_visit_procedure` | `DrVisitProcedure/DrVisitProcedure.tsx` | Verified |
| Clinical Care | Investigation Ordered | `/investigation-ordered` | `investigation_ordered` | `InvestigationOrdered/InvestigationOrdered.tsx` | Verified |
| Inpatient & IPD | Indoor Register | `/indoor-register` | `indoor_register` | `IndoorRegister/IndoorRegister.tsx` | Verified |
| Inpatient & IPD | Room Status | `/room-status` | `room_status` | `RoomStatus/RoomStatus.tsx` | Verified |
| Inpatient & IPD | Room Charges | `/room-charges` | `room_charges` | `RoomCharges/RoomCharges.tsx` | Verified |
| Inpatient & IPD | OT Entry | `/ot-entry` | `ot_entry` | `OtEntry/OtEntry.tsx` | Verified |
| Inpatient & IPD | Operation Charges | `/operation-charges` | `operation_charges` | `OperationCharges/OperationCharges.tsx` | Verified |
| Inpatient & IPD | Indoor Summary | `/indoor-summary` | `indoor_summary` | `IndoorSummaryChart/IndoorSummaryChart.tsx` | Verified |
| Inpatient & IPD | Indoor Option | `/indoor-option` | `indoor_option` | `IndoorOption/IndoorOption.tsx` | Verified |
| Inpatient & IPD | Discharge Card | `/discharge-card` | `discharge_card` | `DischargeCard/DischargeCard.tsx` | Verified |
| Billing & Finance | Accounts & Finance | `/accounts` | `accounts` | `Accounts/AccountsDashboard.tsx` | Verified |
| Billing & Finance | Finance Ops & Claims | `/finance-operations` | `finance_operations` | `Enterprise/FinanceOperations.tsx` | Verified |
| Billing & Finance | Billing | `/billing` | `billing` | `Billing/Billing.tsx` | Verified |
| Billing & Finance | Inpatient Bill | `/inpatient-bill` | `inpatient_bill` | `InpatientBill/InpatientBill.tsx` | Verified |
| Billing & Finance | Inpatient Receipt | `/inpatient-receipt` | `inpatient_receipt` | `InpatientReceipt/InpatientReceipt.tsx` | Verified |
| Billing & Finance | Part Payment | `/part-payment` | `part_payment` | `PartPayment/PartPayment.tsx` | Verified |
| Billing & Finance | Deposit Entry | `/deposit-entry` | `deposit_entry` | `DepositEntry/DepositEntry.tsx` | Verified |
| Masters | Standard Prescription Master | `/standard-prescription-master` | `standard_prescription_master` | `StandardPrescriptionMaster/StandardPrescriptionMaster.tsx` | Verified |
| Masters | Clinical Notes (Template) | `/clinical-notes-template` | `clinical_notes_template` | `PatientHistory/PatientHistory.tsx` (shared component) | Verified |
| Masters | Advice Master | `/advice-master` | `advice_master` | `AdviceMaster/AdviceMaster.tsx` | Verified |
| Masters | Bed Master | `/bed-master` | `bed_master` | `BedMaster/BedMaster.tsx` | Verified |
| Masters | Operation Group Master | `/operation-group-master` | `operation_group_master` | `OperationGroupMaster/OperationGroupMaster.tsx` | Verified |
| Masters | Room Type Master | `/room-type-master` | `room_type_master` | `RoomTypeMaster/RoomTypeMaster.tsx` | Verified |
| Masters | Visiting Type Master | `/visiting-type-master` | `visiting_type_master` | `VisitingTypeMaster/VisitingTypeMaster.tsx` | Verified |
| Masters | Visit Procedure Header Master | `/visit-procedure-header-master` | `visit_procedure_header_master` | `VisitProcedureHeaderMaster/VisitProcedureHeaderMaster.tsx` | Verified |
| Masters | OPD Patient Category | `/opd-patient-category` | `opd_patient_category` | `OPDPatientCategory/OPDPatientCategory.tsx` | Verified |
| Masters | OPD Charges Master | `/opd-charges-master` | `opd_charges_master` | `OPDChargesMaster/OPDChargesMaster.tsx` | Verified |
| Masters | Department Master | `/department-master` | `department_master` | `DepartmentMaster/DepartmentMaster.tsx` | Verified |
| Masters | Insurance Company Master | `/insurance-company-master` | `insurance_company_master` | `InsuranceCompanyMaster/InsuranceCompanyMaster.tsx` | Verified |
| Masters | OPD Charges Profile | `/opd-charges-profile` | `opd_charges_profile` | `OPDChargesProfile/OPDChargesProfile.tsx` | Verified |
| Masters | Short Form Master | `/short-form-master` | `short_form_master` | `ShortFormMaster/ShortFormMaster.tsx` | Verified |
| Reports & Certs | Today Report Dashboard | `/today-report-dashboard` | `dashboard` | `TodayReportDashboard/TodayReportDashboard.tsx` | Verified |
| Reports & Certs | Death Certificate | `/death-certificate` | `death_certificate` | `DeathCertificate/DeathCertificate.tsx` | Verified |
| Reports & Certs | Medical Certificate | `/medical-certificate` | `medical_certificate` | `MedicalCertificate/MedicalCertificate.tsx` | Verified |
| Reports & Certs | MLC Certificate | `/mlc-certificate` | `mlc_certificate` | `MlcCertificate/MlcCertificate.tsx` | Verified |
| Reports & Certs | Certificate Template | `/certificate-template` | `certificate_template` | `CertificateTemplate/CertificateTemplate.tsx` | Verified |
| Communication | Contact List | `/contact-list` | `contact_list` | `ContactList/ContactList.tsx` | Verified |
| Communication | Intercomm Display | `/intercomm-display` | `intercomm_display` | `IntercommDisplay/IntercommDisplay.tsx` | Verified |
| Administration | Roles & Permissions | `/roles` | `roles_permissions` | `Roles/RolesPermissions.tsx` | Verified |
| Administration | User Management | `/users` | `user_management` | `Users/UserManagement.tsx` | Verified |
| Administration | Demo Leads & Approvals | `/demo-requests` | `demo_requests` | `Admin/DemoRequestAdmin.tsx` | Verified |
| Administration | Security Audit Logs | `/audit-logs` | `audit_logs` | `Enterprise/AuditLogViewer.tsx` | Verified |
| Administration | System Health & Backup | `/system-health` | `system_health` | `Enterprise/SystemHealthBackup.tsx` | Verified |
| Administration | Enterprise P3 (Branch/FHIR) | `/enterprise-p3` | `enterprise_p3` | `Enterprise/EnterpriseP3Hub.tsx` | Verified |

## 3. Navigation & Redundancy Notes
- `PatientReportingHistoryModal.tsx` and `BarcodeCameraModal.tsx` are modal components invoked inside `PatientRegistration.tsx` / `AllPatientHistory.tsx`.
- `/clinical-notes-template` renders `<PatientHistory />` rather than a separate template builder component.
- `/patient-registration-list` and `/bill-preview` are reachable directly via URL or in-page navigation buttons rather than sidebar items.
