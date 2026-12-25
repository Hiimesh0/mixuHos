# 13 — HR, Admin, RBAC & Reporting Comparison

## 42. HR and Staff Management (`PARTIALLY IMPLEMENTED` | Priority: `P3`)
- **Danphe (`IMPLEMENTED`):** `EmployeeController.cs, EmployeeSettingsController.cs, app/employee/` — Employee profiles, designations, departments, signatures
- **Mixu (`PARTIALLY IMPLEMENTED`):** `UserManagement.tsx, ContactList.tsx, DoctorMaster.tsx` — System users, intercom contacts, doctors
- **Missing:** Non-login HR staff directory & document/license expiry | **Integration Gap:** None
- **Recommendation:** Add Staff HR profile fields (Complexity: Medium, Value: Medium)

## 43. Staff Attendance (`MISSING` | Priority: `P4`)
- **Danphe (`PARTIALLY IMPLEMENTED`):** `PayrollController.cs, PayrollDbContext.cs` — Attendance import/tracking for payroll
- **Mixu (`MISSING`):** `—` — No staff attendance tracking
- **Missing:** Shift/attendance log | **Integration Gap:** None
- **Recommendation:** Postpone (P4) — external HR/biometric (Complexity: High, Value: Low)

## 44. Payroll (`MISSING` | Priority: `P4`)
- **Danphe (`PARTIALLY IMPLEMENTED`):** `PayrollController.cs, PayrollDbContext.cs, app/payroll-module/` — Basic salary/payslip generation
- **Mixu (`MISSING`):** `—` — No payroll module
- **Missing:** Salary, deductions, payslips | **Integration Gap:** None
- **Recommendation:** Postpone (P4) — use dedicated accounting/HR (Complexity: High, Value: Low)

## 45. Doctor Roster (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `SchedulingController.cs, SchedulingDbContext.cs, app/scheduling/` — Doctor duty roster & OPD shift scheduling
- **Mixu (`MISSING`):** `—` — No doctor shift/roster calendar
- **Missing:** Weekly doctor duty schedule | **Integration Gap:** Appointments don't check doctor duty
- **Recommendation:** Add Doctor Schedule/Roster (Complexity: Medium, Value: Medium)

## 46. User Management (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `SecurityController.cs, DanpheEMR.Security` — User accounts, employee link, active/inactive, password reset
- **Mixu (`IMPLEMENTED`):** `UserManagement.tsx, UsersListView, UserDetailView` — Create/edit users, assign role & branch, revoke sessions
- **Missing:** Self-service password reset | **Integration Gap:** None
- **Recommendation:** Retain & add self-service password change (Complexity: Low, Value: High)

## 47. Roles and Permissions (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `SecurityController.cs, DanpheRBAC.cs, RbacPermission.cs` — Role -> Permission -> Route mapping
- **Mixu (`IMPLEMENTED`):** `RolesPermissions.tsx, RolesListView, security.py` — Page + action permissions matrix
- **Missing:** Enforce HasPagePermission on domain_views.py endpoints! | **Integration Gap:** domain_views.py lacks auth/permission classes
- **Recommendation:** CRITICAL P0: Apply SessionTokenAuthentication & HasPagePermission to all domain_views.py (Complexity: Low, Value: High)

## 48. Audit Logs (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `Startup.cs (Audit.SqlServer DanpheAudit)` — DB-level audit logging table
- **Mixu (`IMPLEMENTED`):** `AuditLogViewer.tsx, AuditLogsListView, audit_logs.json` — App-level audit log viewer
- **Missing:** Log all domain_views.py mutations | **Integration Gap:** Only auth/selected views log events
- **Recommendation:** Add automatic audit logging mixin to GenericRepositoryDetailView (Complexity: Low, Value: High)

## 49. Reports and Analytics (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `ReportingController.cs, BillingReportsController.cs, DynamicReportingController.cs, app/reporting/` — 50+ hospital operational, billing, ADT, lab, pharmacy reports
- **Mixu (`PARTIALLY IMPLEMENTED`):** `AccountsDashboard.tsx, TodayReportDashboard.tsx, universalReportEngine.ts` — Accounts PDF/Excel/CSV + Print Preview
- **Missing:** Department-wise OPD/IPD/Lab/Pharmacy operational reports | **Integration Gap:** No Pharmacy/Lab turnaround analytics
- **Recommendation:** Add Lab, Pharmacy, and ADT operational report presets (Complexity: Medium, Value: High)

## 50. Administration & System Configuration (`IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `SettingsController.cs, ParametersController.cs, SystemAdminController.cs` — System parameters, master settings, fiscal years
- **Mixu (`IMPLEMENTED`):** `SystemHealthBackup.tsx, DemoRequestAdmin.tsx, EnterpriseP3Hub.tsx` — Health check, JSON backup, branches, demo approval, masters
- **Missing:** Scheduled auto-backup & SQLite/PG migration UI | **Integration Gap:** None
- **Recommendation:** Add automated backup scheduling (Complexity: Low, Value: Medium)
