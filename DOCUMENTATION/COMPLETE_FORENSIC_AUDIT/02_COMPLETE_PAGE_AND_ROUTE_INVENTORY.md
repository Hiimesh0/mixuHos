# FORENSIC AUDIT REPORT 02: COMPLETE PAGE AND ROUTE INVENTORY

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Full Inventory of All 50 Route Declarations, 46 Component Modules, Direct URL Loading, and Page Refresh  

---

## 1. Master Route & Component Inventory Table

The application registers 50 `<Route>` declarations in `frontend/src/App.tsx`, mapping to 46 distinct page components.

| Index | Path | Component | Navigation Source | Direct URL / Refresh Behavior | Operational Status |
|:---:|:---|:---|:---|:---|:---:|
| 1 | `/login` | `Login.tsx` | Unauthenticated Default | Works cleanly; checks token and redirects | **Functional** |
| 2 | `/` | Navigate to `/patient-registration` | Default Authenticated Root | Redirects to `/patient-registration` | **Functional** |
| 3 | `/patient-registration` | `PatientRegistration.tsx` | Top Nav / Working Item #1 | Loads complete patient registration form | **Functional** |
| 4 | `/patient-history` | `PatientRegistrationList.tsx` | Top Nav / Working Item #2 | **ROUTING MISMATCH**: Sidebar says "Patient History" but loads Patient Registration List! | **Defect (P1)** |
| 5 | `/patient-registration-list`| `PatientRegistrationList.tsx` | URL / List view button | Loads patient table and filters cleanly | **Functional** |
| 6 | `/clinical-notes-template` | `PatientHistory.tsx` | Master Submenu | **ROUTING MISMATCH**: The actual Patient History consultation encounter notes component is routed here! | **Defect (P1)** |
| 7 | `/bill-preview` | `BillPreview.tsx` | Billing module link | Loads printable receipt preview for patient | **Functional** |
| 8 | `/patient-past-info` | `PatientPastInfo.tsx` | Other Modules / Inpatient | Loads longitudinal history across admissions & visits | **Functional** |
| 9 | `/part-payment` | `PartPayment.tsx` | Other Modules -> Finance | Loads part payment receipt entry form | **Functional** |
| 10 | `/room-charges` | `RoomCharges.tsx` | Other Modules -> Inpatient | Displays daily bed & ward occupancy charges | **Functional** |
| 11 | `/room-status` | `RoomStatus.tsx` | Other Modules -> Inpatient | Displays visual grid of vacant/occupied hospital beds | **Functional** |
| 12 | `/ot-entry` | `OtEntry.tsx` | Other Modules -> Clinical | Operation theatre scheduling & surgical records | **Functional** |
| 13 | `/operation-charges` | `OperationCharges.tsx` | Other Modules -> Inpatient | OT billing & surgeon fee allocation | **Functional** |
| 14 | `/indoor-summary` | `IndoorSummaryChart.tsx` | Other Modules -> Inpatient | Active IPD inpatient census chart | **Functional** |
| 15 | `/indoor-option` | `IndoorOption.tsx` | Other Modules -> Inpatient | **INERT UI SHELL**: 20 action cards have no onClick handlers! | **Defect (P1)** |
| 16 | `/inpatient-receipt` | `InpatientReceipt.tsx` | Other Modules -> Finance | Generates IPD deposit and advance receipts | **Functional** |
| 17 | `/inpatient-bill` | `InpatientBill.tsx` | Other Modules -> Finance | **PHANTOM SAVE DEFECT**: Calls nonexistent patientApi.createBill() | **Defect (P0)** |
| 18 | `/discharge-card` | `DischargeCard.tsx` | Other Modules -> Clinical | Clinical discharge summary & medication advice | **Functional** |
| 19 | `/deposit-entry` | `DepositEntry.tsx` | Other Modules -> Finance | IPD advance deposit collector | **Functional** |
| 20 | `/billing` | `Billing.tsx` | Other Modules -> Finance | OPD test & consultation billing register | **Functional** |
| 21 | `/dr-visit-procedure` | `DrVisitProcedure.tsx` | Other Modules -> Clinical | Inpatient bedside visit & doctor rounds recorder | **Functional** |
| 22 | `/investigation-ordered` | `InvestigationOrdered.tsx` | Other Modules -> Clinical | Pathology & radiology investigation ordering | **Functional** |
| 23 | `/indoor-register` | `IndoorRegister.tsx` | Other Modules -> Inpatient | Inpatient admission registry & bed allocation | **Functional** |
| 24 | `/contact-list` | `ContactList.tsx` | Master -> Directory | Hospital staff, doctors & vendor phone directory | **Functional** |
| 25 | `/intercomm-display` | `IntercommDisplay.tsx` | Master -> Directory | Speed-dial internal intercom extensions | **Functional** |
| 26 | `/medicine-master` | `MedicineMaster.tsx` | Top Nav / Working Item #4 | Pharmacy formulary & drug inventory master | **Functional** |
| 27 | `/standard-prescription-master`| `StandardPrescriptionMaster.tsx`| Master -> Prescription | Pre-configured disease medication templates | **Functional** |
| 28 | `/advice-master` | `AdviceMaster.tsx` | Master -> Clinical | Standard discharge instructions & dietary advice | **Functional** |
| 29 | `/bed-master` | `BedMaster.tsx` | Master -> IPD Master | Hospital ward & bed configuration master | **Functional** |
| 30 | `/operation-group-master` | `OperationGroupMaster.tsx` | Master -> IPD Master | Surgical group categorization (General, Ortho, etc.) | **Functional** |
| 31 | `/room-type-master` | `RoomTypeMaster.tsx` | Master -> IPD Master | Room classifications (Deluxe, Semi, ICU, General) | **Functional** |
| 32 | `/visiting-type-master` | `VisitingTypeMaster.tsx` | Master -> IPD Master | Doctor round billing rates (Routine, Emergency, ICU) | **Functional** |
| 33 | `/visit-procedure-header-master`| `VisitProcedureHeaderMaster.tsx`| Master -> IPD Master | **IN-MEMORY ONLY**: Does not persist to backend JSON! | **Defect (P2)** |
| 34 | `/opd-patient-category` | `OPDPatientCategory.tsx` | Master -> OPD Master | OPD patient pricing tiers (General, Staff, BPL, etc.) | **Functional** |
| 35 | `/opd-charges-master` | `OPDChargesMaster.tsx` | Master -> OPD Master | **IN-MEMORY ONLY**: Does not persist to backend JSON! | **Defect (P2)** |
| 36 | `/department-master` | `DepartmentMaster.tsx` | Master -> Masters | Medical departments (Medicine, Surgery, Cardiology) | **Functional** |
| 37 | `/doctor-master` | `DoctorMaster.tsx` | Top Nav / Working Item #3 | Attending & visiting doctor profiles and fee schedules | **Functional** |
| 38 | `/insurance-company-master`| `InsuranceCompanyMaster.tsx`| Master -> Masters | TPA & Insurance company payer directory | **Functional** |
| 39 | `/opd-charges-profile` | `OPDChargesProfile.tsx` | Master -> OPD Master | **IN-MEMORY ONLY**: Does not persist to backend JSON! | **Defect (P2)** |
| 40 | `/echo-report` | `EchoReport.tsx` | Top Nav / Working Item #6 | Complete 2D Echocardiography clinical report generator | **Functional** |
| 41 | `/short-form-master` | `ShortFormMaster.tsx` | Master -> Clinical | EMR clinical abbreviations and shorthand triggers | **Functional** |
| 42 | `/report-template` | `ReportTemplate.tsx` | Top Nav / Working Item #5 | Structured diagnostic reporting template builder | **Functional** |
| 43 | `/today-report-dashboard` | `TodayReportDashboard.tsx`| Reports -> Daily | Live daily clinical orders and diagnostic tracker | **Functional** |
| 44 | `/death-certificate` | `DeathCertificate.tsx` | Certificates | Cause of death certification document generator | **Functional** |
| 45 | `/medical-certificate` | `MedicalCertificate.tsx` | Certificates | Medical fitness / sick leave certification generator | **Functional** |
| 46 | `/mlc-certificate` | `MlcCertificate.tsx` | Certificates | Medico-Legal Case (MLC) injury document generator | **Functional** |
| 47 | `/certificate-template` | `CertificateTemplate.tsx` | Certificates | Custom institutional certificate layout builder | **Functional** |
| 48 | `*` | Wildcard Fallback | Any unregistered path | Redirects to `/patient-registration` | **Catch-all** |

---

## 2. Forensic Discovery: Critical Route Mismatches

Four distinct navigation triggers across the application call `navigate(...)` with target URLs that do NOT exist in `App.tsx`. Because `App.tsx` defines a wildcard fallback `<Route path="*" element={<Navigate to="/patient-registration" replace />} />`, clicking any of these links unexpectedly throws the user back to the Patient Registration form:

1. **`IndoorSummaryChart.tsx` (Line 320)**:
   - Call: `navigate('/deposit')`
   - Expected Target: `/deposit-entry`
   - Actual Behavior: Hits `*` wildcard and redirects to `/patient-registration`.
2. **`InpatientBill.tsx` (Line 512)**:
   - Call: `navigate('/indoor-summary-chart')`
   - Expected Target: `/indoor-summary`
   - Actual Behavior: Hits `*` wildcard and redirects to `/patient-registration`.
3. **`InpatientReceipt.tsx` (Line 354)**:
   - Call: `navigate('/indoor-summary-chart')`
   - Expected Target: `/indoor-summary`
   - Actual Behavior: Hits `*` wildcard and redirects to `/patient-registration`.
4. **`IntercommDisplay.tsx` (Line 180)**:
   - Call: `navigate('/contacts')`
   - Expected Target: `/contact-list`
   - Actual Behavior: Hits `*` wildcard and redirects to `/patient-registration`.

