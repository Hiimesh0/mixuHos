# 05 — Patient & OPD Comparison

## 1. Dashboard (`IMPLEMENTED` | Priority: `P3`)
- **Danphe (`IMPLEMENTED`):** `DashboardController.cs, app/dashboards/` — KPIs across OPD/IPD/Lab/Pharmacy
- **Mixu (`IMPLEMENTED`):** `HospitalDashboard.tsx, DoctorDashboard.tsx, TodayReportDashboard.tsx` — Role-based landing dashboards
- **Missing:** Multi-department live KPI drilldowns | **Integration Gap:** None
- **Recommendation:** Add pharmacy & lab turnaround widgets (Complexity: Low, Value: Medium)

## 2. Patient Registration (`IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `PatientController.cs, PatientDbContext.cs, app/patients/` — Demographics + PatientCode + Photo + Address + Membership
- **Mixu (`IMPLEMENTED`):** `PatientRegistration.tsx, PatientListCreateView, serializers.py` — UHID + barcode sticker + Reference By + record lock
- **Missing:** Patient photo upload, duplicate merge | **Integration Gap:** None
- **Recommendation:** Add duplicate phone/name warning & photo upload (Complexity: Low, Value: Medium)

## 3. Patient Search (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PatientController.cs, PatientDbContext.cs` — Server-side paginated search by name/code/phone
- **Mixu (`IMPLEMENTED`):** `AllPatientHistory.tsx, PatientRegistrationList.tsx, PatientListCreateView` — Search by UHID, name, mobile, date filter
- **Missing:** Server-side pagination for 100k+ scale | **Integration Gap:** None
- **Recommendation:** Add server-side pagination + indexed search in SQLite/PG (Complexity: Medium, Value: High)

## 4. Patient History (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `VisitSummaryController.cs, ClinicalDbContext.cs, app/clinical/` — Unified encounter timeline across OPD/IPD/Labs/Rx
- **Mixu (`PARTIALLY IMPLEMENTED`):** `PatientHistory.tsx, PatientPastInfo.tsx, PatientVisitsView` — Visit notes + vitals + reporting history modal
- **Missing:** Unified cross-module timeline (Rx + Lab + IPD + Bills in one view) | **Integration Gap:** Manual switching between tabs
- **Recommendation:** Build unified Patient 360 encounter timeline (Complexity: Medium, Value: High)

## 5. Appointment Management (`IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `AppointmentController.cs, AppointmentDbContext.cs, app/appointments/` — Doctor slot scheduling, booking, reschedule, cancel
- **Mixu (`IMPLEMENTED`):** `AppointmentsQueue.tsx, AppointmentListCreateView` — Create/update appointment with token
- **Missing:** Doctor leave/slot blocking & calendar view | **Integration Gap:** No link to Doctor Roster
- **Recommendation:** Add doctor slot availability & rescheduling (Complexity: Medium, Value: High)

## 6. Patient Queue Management (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `QueueManagementController.cs, QueueManagementDbContext.cs, app/queue-management/` — Live OPD waiting-area token display & status
- **Mixu (`PARTIALLY IMPLEMENTED`):** `AppointmentsQueue.tsx` — Internal staff queue list
- **Missing:** Public waiting-room TV token screen + audio call | **Integration Gap:** No public display route
- **Recommendation:** Add /token-display full-screen TV view (Complexity: Low, Value: Medium)

## 7. OPD Billing (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `BillingController.cs, BillingDbContext.cs, app/billing/` — Provisional/final OPD invoice, credit, settlement, return
- **Mixu (`IMPLEMENTED`):** `Billing.tsx, BillPreview.tsx, PatientBillView, bill_pdf.py` — OPD service charges, discount, payment mode, PDF/Print Preview
- **Missing:** Provisional credit billing & credit-note bill return | **Integration Gap:** OPD charges not auto-pulled from Lab/Pharmacy orders
- **Recommendation:** Auto-pull pending OPD orders into Billing (Complexity: Medium, Value: High)
