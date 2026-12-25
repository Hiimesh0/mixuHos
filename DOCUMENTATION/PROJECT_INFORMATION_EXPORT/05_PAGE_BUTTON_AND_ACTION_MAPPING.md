# 05. Page Button and User Action Mapping

All interactive controls traced directly to `.tsx` event handlers across `frontend/src/components/`.

| Page | Button / Action | Component File | Event Handler | API Called | Data Affected | Next Page / Result |
|---|---|---|---|---|---|---|
| Login | Continue / Create Admin | `Login/Login.tsx` | `handleLogin` / `handleInitialSetupSubmit` | `POST /api/auth/login/` or `/initial-setup/` | `sessions.json` / `users.json` | Redirect to `landing_route` |
| Patient Registration | Register / Save Patient | `PatientRegistration/PatientRegistration.tsx` | `handleSubmit()` | `POST /api/patients/` or `PUT /api/patients/<id>/` | `patients.json` | Locks record & updates `?id=<uhid>` |
| Patient Registration | Save & New | `PatientRegistration/PatientRegistration.tsx` | `handleSubmit(undefined, true)` | `POST /api/patients/` | `patients.json` | Resets form for next entry |
| Patient Registration | Clear Form / Cancel Edit | `PatientRegistration/PatientRegistration.tsx` | `handleResetForm` / `handleCancelEdit` | None | Local state | Restores defaults / locked snapshot |
| Patient Registration | Edit Record | `PatientRegistration/PatientRegistration.tsx` | `handleUnlockForEdit` | None | Local `isLocked` state | Enables edit mode |
| Patient Registration | Print Bill Card / Sticker | `PatientRegistration/PatientRegistration.tsx` | `handlePrintBillCard` / `handlePrintSticker` | `/api/patients/<id>/bill.pdf` / `sticker.pdf` | Read-only PDF | Opens PDF / print modal |
| Patient Registration | Reporting History / Past Timeline | `PatientRegistration/PatientRegistration.tsx` | `setReportingHistoryPatient` / `navigate` | `/api/patients/<id>/reports/` | Read-only | Opens modal / `/patient-past-info` |
| All Patient History | Search / Filters / Open | `AllPatientHistory/AllPatientHistory.tsx` | `loadPatientDatabase`, `handleResetFilters`, `handleOpenPatientBill` | `GET /api/patients/`, `/api/patients/reports-summary/` | Read-only | Navigates to `/patient-registration` or `/billing` |
| Appointments Queue | Book Appointment & Issue Token | `Enterprise/AppointmentsQueue.tsx` | `handleBookAppointment` | `POST /api/appointments/` | `appointments.json` | Assigns `OPD-###` token |
| Appointments Queue | Check-In / In-Consult / Complete / Cancel | `Enterprise/AppointmentsQueue.tsx` | `updateStatus` | `PUT /api/appointments/<id>/` | `appointments.json` | Updates queue status |
| Doctor Workbench | Refresh / Status Advance | `Enterprise/DoctorDashboard.tsx` | `loadWorkbench` / `advanceStatus` | `GET/PUT /api/appointments/` | `appointments.json` | Updates consultation queue |
| Pharmacy Dispensing | Add Item / Confirm Dispense | `Enterprise/PharmacyDispensing.tsx` | `addToCart` / `handleDispense` | `POST /api/pharmacy/dispense/` | `pharmacy_dispenses.json`, `medicines.json` | Issues `DSP-*` & deducts `stockQty` |
| Lab Queue | Save & Verify Result | `Enterprise/LabQueue.tsx` | `saveAndVerifyResult` | `PUT /api/investigations/<id>/` | `investigations.json` | Updates status & unlocks report |
| Nursing Station | Save Vitals / MAR / Handover | `Enterprise/NursingStation.tsx` | `handleSaveTask` | `POST/PUT /api/nursing-tasks/` | `nursing_tasks.json` | Persists nursing task |
| Echo Report | Save Draft / Finalize / Print / PDF | `EchoReport/EchoReport.tsx` | `handleSaveDraft`, `handlePrintReport`, `handleExportPdf` | `POST/PUT /api/echo-reports/`, `.../finalize/` | `echo_reports.json` | Saves/locks Echo report & prints |
| Billing (OPD) | Add Row / Save / Print / Cancel | `Billing/Billing.tsx` | `handleAddItem`, `handleSave`, `handlePrint`, `handleCancel` | `POST /api/patients/<id>/bill/` | `bills.json` | Issues sequential invoice |
| Inpatient Register | Save Admission / Print / Sticker | `IndoorRegister/IndoorRegister.tsx` | `handleSave`, `handlePrintAdmission`, `handlePrintSticker` | `POST /api/admissions/` | `admissions.json`, `beds.json` | Allocates bed & creates `IPD-*` |
| Discharge Card | Save Discharge / Print | `DischargeCard/DischargeCard.tsx` | `handleSaveDischarge`, `handlePrint` | `POST /api/discharges/` | `discharges.json`, `admissions.json`, `beds.json` | Marks discharged & vacates bed |
| Finance Operations | Submit Refund / Approve / Reject / Expense / Closing / TPA | `Enterprise/FinanceOperations.tsx` | `submitRefund`, `actRefund`, `submitExpense`, `submitClosing`, `submitClaim` | `/api/refund-requests/*`, `/api/expenses/`, `/api/cashier-closings/`, `/api/tpa-claims/` | Respective JSON files | Persists finance ops & audit logs |
| Accounts Dashboard | Period Filter / Export PDF, Excel, CSV | `Accounts/AccountsDashboard.tsx` & `AccountsExportModal.tsx` | `handlePeriodChange`, `handleDownloadPdf`, `handleDownloadExcel`, `handleDownloadCsv` | `GET /api/accounts/summary/`, `/transactions/`, `/export/` | Read-only financial aggregation | Downloads report file |
| Roles / Users / Audit / System | Save / Delete / Export CSV / Download ZIP | `RolesPermissions.tsx`, `UserManagement.tsx`, `AuditLogViewer.tsx`, `SystemHealthBackup.tsx`, `EnterpriseP3Hub.tsx` | `handleSaveRole`, `handleSaveUser`, `exportCsv`, `downloadBackup`, `handleCreateBranch`, `handleAddBloodUnit`, `fetchFhirBundle` | `/api/roles/`, `/api/users/`, `/api/audit-logs/`, `/api/system/backup/`, `/api/branches/`, `/api/blood-bank/`, `/api/fhir/Patient/<uhid>/` | Respective JSONs / ZIP / FHIR JSON | Persists RBAC/P3 data or downloads export |

*Note: All primary modules use `<GlobalBottomActionBar />` (`Ctrl+S` Save, `Ctrl+P` Print, `Esc` Cancel).*
