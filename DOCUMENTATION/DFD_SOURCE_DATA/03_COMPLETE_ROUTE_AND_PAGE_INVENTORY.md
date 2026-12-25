# DFD SOURCE DATA: COMPLETE ROUTE AND PAGE INVENTORY

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-03`  

---

## 1. COMPREHENSIVE ROUTE INVENTORY TABLE

Every single `<Route>` registered in `frontend/src/App.tsx` (53 total route entries) is catalogued below with its target component, parameters, and navigation source:

| Route Path | Target Component | Source File Path | URL Parameters Handled | Sidebar / UI Trigger | Purpose |
|:---|:---|:---|:---|:---|:---|
| `/login` | `Login` | `src/components/Login/Login.tsx` | None | Auth redirect | Authentication screen |
| `/` | `Navigate` | Redirects to `/patient-registration` | None | Initial load | Default landing page |
| `/patient-registration` | `PatientRegistration` | `src/components/PatientRegistration/PatientRegistration.tsx` | `?id=PAT-XXXX` | Sidebar "Patient Registration" | Patient demographic intake |
| `/patient-registration-list`| `PatientRegistrationList`| `src/components/PatientRegistration/PatientRegistrationList.tsx` | None | Sidebar / Top button | Searchable patient registry |
| `/patient-history` | `PatientHistory` | `src/components/PatientHistory/PatientHistory.tsx` | `?uhid=UHID-XXXX`, `?id=` | Sidebar / List action | OPD doctor consultation & Rx |
| `/clinical-notes-template` | `PatientHistory` | `src/components/PatientHistory/PatientHistory.tsx` | `?uhid=UHID-XXXX` | Sidebar "Clinical Notes" | Alias to consultation notes |
| `/patient-past-info` | `PatientPastInfo` | `src/components/PatientHistory/PatientPastInfo.tsx` | `?uhid=UHID-XXXX` | Sidebar "Patient Past Info" | Inpatient past stays timeline |
| `/dr-visit-procedure` | `DrVisitProcedure` | `src/components/DrVisitProcedure/DrVisitProcedure.tsx` | `?admId=`, `?uhid=`, `?ipd=` | Sidebar "Dr. Visit & Procedure"| Consultant rounds & procedures |
| `/indoor-option` | `IndoorOption` | `src/components/IndoorOption/IndoorOption.tsx` | `?uhid=`, `?admId=` | Sidebar "Indoor Option" | Admission & bed assignment |
| `/indoor-summary` | `IndoorSummaryChart` | `src/components/IndoorSummaryChart/IndoorSummaryChart.tsx` | None | Sidebar "Indoor Summary" | Inpatient bed & charge matrix |
| `/indoor-summary-chart` | `Navigate` | Redirects to `/indoor-summary` | None | Legacy link | Route alias redirect |
| `/indoor-register` | `IndoorRegister` | `src/components/IndoorRegister/IndoorRegister.tsx` | None | Sidebar "Indoor Register" | Inpatient admission logbook |
| `/room-status` | `RoomStatus` | `src/components/RoomStatus/RoomStatus.tsx` | None | Sidebar "Room Status" | Bed occupancy dashboard |
| `/room-charges` | `RoomCharges` | `src/components/RoomCharges/RoomCharges.tsx` | None | Sidebar "Room Charges" | Ward rate schedule |
| `/bed-master` | `BedMaster` | `src/components/BedMaster/BedMaster.tsx` | None | Sidebar "Bed Master" | Bed inventory CRUD |
| `/room-type-master` | `RoomTypeMaster` | `src/components/RoomTypeMaster/RoomTypeMaster.tsx` | None | Sidebar "Room Type Master" | Room classification CRUD |
| `/ot-entry` | `OtEntry` | `src/components/OtEntry/OtEntry.tsx` | `?admId=` | Sidebar "OT Entry" | Surgical operation theater logs |
| `/operation-charges` | `OperationCharges` | `src/components/OperationCharges/OperationCharges.tsx` | None | Sidebar "Operation Charges" | Surgery rate schedules |
| `/operation-group-master` | `OperationGroupMaster`| `src/components/OperationGroupMaster/OperationGroupMaster.tsx`| None | Sidebar "Operation Group" | Surgery classification master |
| `/discharge-card` | `DischargeCard` | `src/components/DischargeCard/DischargeCard.tsx` | `?admId=`, `?ipd=` | Sidebar "Discharge Card" | Clinical discharge summary |
| `/billing` | `Billing` | `src/components/Billing/Billing.tsx` | `?patientId=`, `?uhid=` | Sidebar "Billing" | OPD invoice desk |
| `/inpatient-bill` | `InpatientBill` | `src/components/InpatientBill/InpatientBill.tsx` | `?admId=`, `?ipd=` | Sidebar "Inpatient Bill" | Comprehensive IPD invoice |
| `/bill-preview` | `BillPreview` | `src/components/BillPreview/BillPreview.tsx` | `?billId=` | Direct link / Modal | Printable invoice preview |
| `/deposit-entry` | `DepositEntry` | `src/components/DepositEntry/DepositEntry.tsx` | `?admId=`, `?uhid=` | Sidebar "Deposit Entry" | Inpatient advance collections |
| `/deposit` | `Navigate` | Redirects to `/deposit-entry` | None | Legacy link | Route alias redirect |
| `/inpatient-receipt` | `InpatientReceipt` | `src/components/InpatientReceipt/InpatientReceipt.tsx` | `?receiptNo=` | Sidebar / Deposit action | Cash receipt print layout |
| `/part-payment` | `PartPayment` | `src/components/PartPayment/PartPayment.tsx` | `?billId=` | Sidebar "Part Payment" | Partial settlement recording |
| `/doctor-master` | `DoctorMaster` | `src/components/DoctorMaster/DoctorMaster.tsx` | None | Sidebar "Doctor Master" | Consultant directory CRUD |
| `/medicine-master` | `MedicineMaster` | `src/components/MedicineMaster/MedicineMaster.tsx` | None | Sidebar "Medicine Master" | Pharmacy formulary CRUD |
| `/standard-prescription-master`| `StandardPrescriptionMaster`| `src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx`| None | Sidebar "Standard Prescr." | Reusable Rx protocol sets |
| `/advice-master` | `AdviceMaster` | `src/components/AdviceMaster/AdviceMaster.tsx` | None | Sidebar "Advice Master" | Clinical advice master |
| `/visiting-type-master`| `VisitingTypeMaster` | `src/components/VisitingTypeMaster/VisitingTypeMaster.tsx` | None | Sidebar "Visiting Type" | Visiting fee categories |
| `/visit-procedure-header-master`| `VisitProcedureHeaderMaster`| `src/components/VisitProcedureHeaderMaster/VisitProcedureHeaderMaster.tsx`| None | Sidebar "Visit Header" | Service head naming master |
| `/opd-patient-category`| `OPDPatientCategory` | `src/components/OPDPatientCategory/OPDPatientCategory.tsx` | None | Sidebar "Patient Category" | Demographic categories |
| `/opd-charges-master` | `OPDChargesMaster` | `src/components/OPDChargesMaster/OPDChargesMaster.tsx` | None | Sidebar "OPD Charges" | Outpatient charge heads |
| `/opd-charges-profile`| `OPDChargesProfile` | `src/components/OPDChargesProfile/OPDChargesProfile.tsx` | None | Sidebar "OPD Profile" | Bundled package profiles |
| `/department-master` | `DepartmentMaster` | `src/components/DepartmentMaster/DepartmentMaster.tsx` | None | Sidebar "Department Master" | Clinical departments |
| `/insurance-company-master`| `InsuranceCompanyMaster`| `src/components/InsuranceCompanyMaster/InsuranceCompanyMaster.tsx`| None | Sidebar "Insurance Master"| TPA & Insurance companies |
| `/short-form-master` | `ShortFormMaster` | `src/components/ShortFormMaster/ShortFormMaster.tsx` | None | Sidebar "Short Form Master" | Clinical abbreviations |
| `/report-template` | `ReportTemplate` | `src/components/ReportTemplate/ReportTemplate.tsx` | None | Sidebar "Report Template" | Diagnostic narrative text |
| `/echo-report` | `EchoReport` | `src/components/EchoReport/EchoReport.tsx` | `?uhid=`, `?reportId=` | Sidebar "Echo Report" | 2D Echo study & calculation |
| `/investigation-ordered`| `InvestigationOrdered`| `src/components/InvestigationOrdered/InvestigationOrdered.tsx`| `?uhid=` | Sidebar "Investigation" | Lab & Imaging orders |
| `/today-report-dashboard`| `TodayReportDashboard`| `src/components/TodayReportDashboard/TodayReportDashboard.tsx`| None | Sidebar "Today Dashboard" | Operational daily summary |
| `/medical-certificate`| `MedicalCertificate` | `src/components/MedicalCertificate/MedicalCertificate.tsx` | `?uhid=` | Sidebar "Medical Cert" | Medical fitness certificate |
| `/death-certificate` | `DeathCertificate` | `src/components/DeathCertificate/DeathCertificate.tsx` | `?uhid=` | Sidebar "Death Cert" | Institutional death cert |
| `/mlc-certificate` | `MlcCertificate` | `src/components/MlcCertificate/MlcCertificate.tsx` | `?uhid=` | Sidebar "MLC Cert" | Medico-legal certificate |
| `/certificate-template`| `CertificateTemplate` | `src/components/CertificateTemplate/CertificateTemplate.tsx` | None | Sidebar "Cert Template" | Legal certificate templates |
| `/contact-list` | `ContactList` | `src/components/ContactList/ContactList.tsx` | None | Sidebar "Contact List" | Hospital internal directory |
| `/contacts` | `Navigate` | Redirects to `/contact-list` | None | Legacy link | Route alias redirect |
| `/intercomm-display` | `IntercommDisplay` | `src/components/IntercommDisplay/IntercommDisplay.tsx` | None | Sidebar "Intercomm" | Department intercom list |
| `*` (Catch-all) | `Navigate` | Redirects to `/patient-registration` | None | Fallback | Unmatched route handler |

