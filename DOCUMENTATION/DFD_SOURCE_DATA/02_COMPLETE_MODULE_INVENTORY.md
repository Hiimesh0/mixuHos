# DFD SOURCE DATA: COMPLETE MODULE INVENTORY

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-02`  

---

## 1. MODULE INVENTORY OVERVIEW

This document provides a comprehensive functional and architectural inventory of all 24 core modules implemented in the Mixu Infosystem application. Every module is verified against its active React component file, registered route, API calls, and backing storage.

---

## 2. DETAILED MODULE-BY-MODULE AUDIT

### MOD-01: Patient Registration
- **Component File:** `frontend/src/components/PatientRegistration/PatientRegistration.tsx`
- **Route:** `/patient-registration`
- **Purpose:** Primary demographic intake and onboarding of outpatients and inpatients.
- **User Roles:** Receptionist, Registration Clerk.
- **Entry Points:** Direct navigation, Sidebar "Patient Registration", Edit button from `/patient-registration-list`.
- **Exit Points:** "Patient List" (`/patient-registration-list`), "View History" (`/patient-history?uhid=`), "Admit" (`/indoor-option?uhid=`).
- **Input Data:** Patient Category, First/Middle/Last Name, Age, Gender, Mobile, Address, City, Relative Name, Relative Phone.
- **Output Data:** Generated UHID (`UHID-XXXX`), Timestamped Patient Record, 24-Sticker Barcode PDF, Thermal Case Paper.
- **Connected Modules:** PatientRegistrationList, PatientHistory, IndoorOption, Billing.
- **API Dependencies:** `patientApi.createPatient()`, `patientApi.updatePatient()`, `patientApi.getHospitalConfig()`.
- **JSON Dependencies:** `patients.json`.
- **Operations:** Create new patient, update demographic, scan barcode/QR via webcam, print sticker sheet.

---

### MOD-02: Patient Registration List
- **Component File:** `frontend/src/components/PatientRegistration/PatientRegistrationList.tsx`
- **Route:** `/patient-registration-list`
- **Purpose:** Master searchable registry table of all registered hospital patients.
- **User Roles:** Receptionist, OPD Clerk, Nurse, Doctor, Administrator.
- **Entry Points:** Sidebar "Patient Registration List", Header button on `/patient-registration`.
- **Exit Points:** Action buttons to Edit (`/patient-registration?id=`), History (`/patient-history?uhid=`), Past Info (`/patient-past-info?uhid=`), Bill (`/billing?patientId=`).
- **Input Data:** Search string (searches by Name, UHID, Mobile, City).
- **Output Data:** Filtered patient rows, pagination controls, status badges.
- **Connected Modules:** PatientRegistration, PatientHistory, PatientPastInfo, Billing.
- **API Dependencies:** `patientApi.getPatients({ search })`.
- **JSON Dependencies:** `patients.json`.
- **Operations:** Read patient list, live debounced filter, direct navigation routing with parameter injection.

---

### MOD-03: Patient Clinical History & Consultation
- **Component File:** `frontend/src/components/PatientHistory/PatientHistory.tsx`
- **Route:** `/patient-history` (also alias `/clinical-notes-template`)
- **Purpose:** OPD consultation desk, clinical notes, vital signs recording, diagnosis, and prescription authoring.
- **User Roles:** OPD Doctor, Consultant Physician.
- **Entry Points:** Sidebar "Patient History", patient action button from list, or after saving registration.
- **Exit Points:** "Log Dr Visit" (`/dr-visit-procedure?uhid=`), "Admit Inpatient" (`/indoor-option?uhid=`), "Billing" (`/billing?uhid=`).
- **Input Data:** Selected UHID, Chief Complaints, Vitals (Pulse, BP Systolic/Diastolic, Temp, Weight, SpO2), Symptoms, Clinical Diagnosis, Rx Medicines (Brand, Dosage, Frequency, Days), General Clinical Advice.
- **Output Data:** Consultation visit record, Printed A4 Medical Prescription with hospital letterhead.
- **Connected Modules:** MedicineMaster, AdviceMaster, DrVisitProcedure, IndoorOption, Billing.
- **API Dependencies:** `clinicalApi.patientVisitsApi.getVisits()`, `clinicalApi.patientVisitsApi.createVisit()`, `masterApi.medicineApi.getMedicines()`, `masterApi.adviceApi.getAdvices()`.
- **JSON Dependencies:** `patient_visits.json`, `medicines.json`, `advices.json`, `patients.json`.
- **Operations:** Read visit timeline, record new consultation, search drug database, print prescription.

---

### MOD-04: Patient Past Info
- **Component File:** `frontend/src/components/PatientHistory/PatientPastInfo.tsx`
- **Route:** `/patient-past-info`
- **Purpose:** Chronological audit of all past hospital admissions, surgical operations, allergies, and discharge outcomes.
- **User Roles:** Consultant Physician, Medical Records Officer.
- **Entry Points:** Sidebar "Patient Past Info", Row action button from `/patient-registration-list`.
- **Input Data:** Query parameter `?uhid=`.
- **Output Data:** Formatted chronological timeline of prior inpatient stays and operative summaries.
- **Connected Modules:** IndoorOption, DischargeCard, PatientRegistrationList.
- **API Dependencies:** `hospitalApi.admissionApi.getAdmissions()`, `hospitalApi.dischargeApi.getDischarges()`.
- **JSON Dependencies:** `admissions.json`, `discharges.json`, `patients.json`.
- **Operations:** Read historical records, aggregate past length of stay, review discharge summaries.

---

### MOD-05: Dr. Visit & Procedure
- **Component File:** `frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx`
- **Route:** `/dr-visit-procedure`
- **Purpose:** Recording daily consultant rounds, visiting specialist fees, and bedside procedures for admitted inpatients.
- **User Roles:** Visiting Doctor, Inpatient Consultant, Ward Nurse.
- **Entry Points:** Sidebar "Dr. Visit & Procedure", Action from `/indoor-option?admId=`, Link from `/patient-history`.
- **Exit Points:** Inpatient Bill (`/inpatient-bill`), Indoor Option (`/indoor-option`).
- **Input Data:** Inpatient Selection, Date, Entry Type (Doctor Visit, Procedure, Nursing), Doctor Name, Service Head / Description, Rate, Quantity, Clinical Remark.
- **Output Data:** Visit/Procedure entry, Updated total patient visiting charges, Inpatient Bill line item.
- **Connected Modules:** IndoorOption, DoctorMaster, VisitProcedureHeaderMaster, InpatientBill.
- **API Dependencies:** `drVisitProcedureApi.getDrVisitProcedures()`, `createDrVisitProcedure()`, `updateDrVisitProcedure()`, `deleteDrVisitProcedure()`, `admissionApi.getAdmissions()`, `doctorApi.getDoctors()`.
- **JSON Dependencies:** `dr_visits_procedures.json`, `admissions.json`, `doctors.json`.
- **Operations:** Full CRUD (Create entry, Read table, Edit row, Update entry, Delete with confirmation), Filter table by type and search query, Quick-fill presets (`+ Dr. Visit`, `+ Procedure`).

---

### MOD-06: Indoor Option (Inpatient Admission & Ward Management)
- **Component File:** `frontend/src/components/IndoorOption/IndoorOption.tsx`
- **Route:** `/indoor-option`
- **Purpose:** Inpatient admission desk, bed assignment, ward transfer, and central inpatient operational hub.
- **User Roles:** Admission Clerk, Ward Sister, Resident Medical Officer.
- **Entry Points:** Sidebar "Indoor Option", button from `/patient-registration`, link from `/patient-history`.
- **Exit Points:** Dr. Visit (`/dr-visit-procedure?admId=`), Inpatient Bill (`/inpatient-bill?admId=`), Deposit (`/deposit-entry?admId=`), Discharge (`/discharge-card?admId=`).
- **Input Data:** Patient UHID, Admission Date & Time, Ward / Room Type, Bed Number, Admitting Doctor, Provisional Diagnosis, Initial Advance Deposit.
- **Output Data:** Admission record (`ADM-XXXXXX`, `IPD-XXXX-XXXX`), Bed occupancy update (`Vacant` -> `Occupied`), Inpatient file cover.
- **Connected Modules:** BedMaster, RoomTypeMaster, DrVisitProcedure, InpatientBill, DepositEntry, DischargeCard.
- **API Dependencies:** `admissionApi.getAdmissions()`, `admissionApi.admitPatient()`, `bedApi.getBeds()`, `bedApi.allocateBed()`, `bedApi.releaseBed()`.
- **JSON Dependencies:** `admissions.json`, `beds.json`, `room_types.json`, `patients.json`.
- **Operations:** Admit patient, allocate vacant bed, transfer bed, trigger discharge workflow.

---

### MOD-07: Indoor Summary Chart
- **Component File:** `frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx`
- **Route:** `/indoor-summary` (also alias `/indoor-summary-chart`)
- **Purpose:** Interactive visual grid displaying all currently admitted inpatients, bed assignments, length of stay, and real-time accrued financial charges.
- **User Roles:** Ward Supervisor, Medical Superintendent, Billing Auditor.
- **Entry Points:** Sidebar "Indoor Summary".
- **Input Data:** Filters (Ward, Doctor, Admission Date Range).
- **Output Data:** Visual patient cards with bed details, days admitted counter, total accrued charges, and direct action shortcuts.
- **Connected Modules:** IndoorOption, DrVisitProcedure, InpatientBill.
- **API Dependencies:** `admissionApi.getAdmissions()`, `drVisitProcedureApi.getDrVisitProcedures()`, `depositApi.getDeposits()`.
- **JSON Dependencies:** `admissions.json`, `dr_visits_procedures.json`, `deposits.json`.
- **Operations:** Aggregate multi-entity inpatient ledger data, calculate bed occupancy durations, compute balance estimates.

---

### MOD-08: Bed Master
- **Component File:** `frontend/src/components/BedMaster/BedMaster.tsx`
- **Route:** `/bed-master`
- **Purpose:** Hospital physical bed inventory management, room classification, and real-time vacancy tracking.
- **User Roles:** Administrator, Ward Master.
- **Entry Points:** Sidebar "Bed Master".
- **Input Data:** Bed Number, Ward Name, Room Type ID, Daily Bed Rate.
- **Output Data:** Bed inventory list, Occupancy metrics (Total, Vacant, Occupied, Cleaning, Maintenance).
- **Connected Modules:** RoomTypeMaster, IndoorOption, RoomStatus.
- **API Dependencies:** `bedApi.getBeds()`, `bedApi.createBed()`, `bedApi.deleteBed()`, `roomTypeApi.getRoomTypes()`.
- **JSON Dependencies:** `beds.json`, `room_types.json`.
- **Operations:** Add bed, delete bed, allocate bed to admission, release bed to vacant, filter by ward.

---

### MOD-09: Room Type Master
- **Component File:** `frontend/src/components/RoomTypeMaster/RoomTypeMaster.tsx`
- **Route:** `/room-type-master`
- **Purpose:** Defines hospital room and ward categories (General, Semi-Private, Deluxe, ICU) and base daily tariff.
- **User Roles:** Administrator, Financial Controller.
- **Entry Points:** Sidebar "Room Type Master".
- **Input Data:** Room Type Name, Code (GEN, SEMI, DLX, ICU), Daily Rate, AC Type (AC / Non-AC), Total Bed Capacity.
- **Output Data:** Master room type definitions consumed by Bed Master and Inpatient Billing.
- **Connected Modules:** BedMaster, InpatientBill, IndoorOption.
- **API Dependencies:** `roomTypeApi.getRoomTypes()`, `roomTypeApi.createRoomType()`.
- **JSON Dependencies:** `room_types.json`.
- **Operations:** Create room category, update base rate, toggle active status.

---

### MOD-10: Inpatient Bill
- **Component File:** `frontend/src/components/InpatientBill/InpatientBill.tsx`
- **Route:** `/inpatient-bill`
- **Purpose:** Comprehensive financial reconciliation and invoice generation for admitted patients.
- **User Roles:** Inpatient Cashier, Billing Manager.
- **Entry Points:** Sidebar "Inpatient Bill", button from `/indoor-option?admId=`.
- **Exit Points:** Inpatient Receipt (`/inpatient-receipt?receiptNo=`), Discharge Card (`/discharge-card`).
- **Input Data:** Admission selection, Discharge Date, Discount Amount, Payment Mode, Remarks.
- **Output Data:** Final itemized bill (`INV-XXXX-XXXX`), Bed charges calculation, Visiting charges aggregation, Advance deposit deduction, Net due amount, Printable A4 hospital invoice.
- **Connected Modules:** IndoorOption, DrVisitProcedure, DepositEntry, OtEntry, BillPreview.
- **API Dependencies:** `patientApi.createBill()`, `admissionApi.getAdmissions()`, `drVisitProcedureApi.getEntries()`, `depositApi.getDeposits()`.
- **JSON Dependencies:** `bills.json`, `admissions.json`, `dr_visits_procedures.json`, `deposits.json`.
- **Operations:** Calculate bed days * daily rate, aggregate consultant rounds, subtract advance deposits, commit settled bill, launch print preview.

---

### MOD-11: Deposit Entry
- **Component File:** `frontend/src/components/DepositEntry/DepositEntry.tsx`
- **Route:** `/deposit-entry` (also alias `/deposit`)
- **Purpose:** Collecting and recording advance or interim cash/UPI payments from admitted patients.
- **User Roles:** Cashier, Billing Clerk.
- **Entry Points:** Sidebar "Deposit Entry", link from `/indoor-option?admId=`.
- **Exit Points:** Receipt print (`/inpatient-receipt`).
- **Input Data:** Patient / Admission selection, Deposit Date, Amount, Payment Mode (Cash, UPI, Card, Cheque), Transaction Reference, Remarks.
- **Output Data:** Generated Receipt Number (`RCP-XXXXXX`), Ledger credit record.
- **Connected Modules:** IndoorOption, InpatientBill, InpatientReceipt.
- **API Dependencies:** `depositApi.getDeposits()`, `depositApi.createDeposit()`, `admissionApi.getAdmissions()`.
- **JSON Dependencies:** `deposits.json`, `admissions.json`.
- **Operations:** Record deposit, update patient credit balance, trigger receipt printing.

---

### MOD-12: Inpatient Receipt
- **Component File:** `frontend/src/components/InpatientReceipt/InpatientReceipt.tsx`
- **Route:** `/inpatient-receipt`
- **Purpose:** Formal printed money receipt generation for deposits and bill settlements.
- **User Roles:** Cashier, Auditor.
- **Entry Points:** Sidebar "Inpatient Receipt", auto-redirect from `/deposit-entry`.
- **Input Data:** Receipt Number (`?receiptNo=`).
- **Output Data:** Printable legal cash receipt document with institution header, amount in words, authorized signature block.
- **Connected Modules:** DepositEntry, InpatientBill.
- **API Dependencies:** `depositApi.getDeposits()`.
- **JSON Dependencies:** `deposits.json`.
- **Operations:** Search receipt by number, render printable CSS layout, invoke `window.print()`.

---

### MOD-13: Discharge Card
- **Component File:** `frontend/src/components/DischargeCard/DischargeCard.tsx`
- **Route:** `/discharge-card`
- **Purpose:** Clinical discharge summary documentation, final diagnosis, condition on discharge, and discharge medications.
- **User Roles:** Attending Physician, Resident Doctor, Ward Nurse.
- **Entry Points:** Sidebar "Discharge Card", action from `/indoor-option?admId=`.
- **Input Data:** Admission ID, Discharge Date & Time, Final Diagnosis, Condition (Recovered, Improved, LAMA, Referred, Deceased), Treatment Summary, Operative Notes, Discharge Medications, Follow-up Instructions, Follow-up Date.
- **Output Data:** Discharge document (`DISCH-XXXX-XXXX`), Admission status change (`Admitted` -> `Discharged`), Bed release trigger.
- **Connected Modules:** IndoorOption, BedMaster, InpatientBill.
- **API Dependencies:** `dischargeApi.getDischarges()`, `dischargeApi.processDischarge()`, `admissionApi.getAdmissions()`.
- **JSON Dependencies:** `discharges.json`, `admissions.json`, `beds.json`.
- **Operations:** Record discharge summary, update admission record, trigger bed status update to Vacant, print discharge card.

---

### MOD-14: OPD Billing
- **Component File:** `frontend/src/components/Billing/Billing.tsx`
- **Route:** `/billing`
- **Purpose:** Invoicing and cash collection for outpatient consultations, pharmacy charges, and diagnostic tests.
- **User Roles:** OPD Cashier, Billing Executive.
- **Entry Points:** Sidebar "Billing", Action button from `/patient-registration-list`.
- **Input Data:** Patient UHID, Charge Profiles / Heads selection, Quantity, Custom Rate, Discount, Payment Mode.
- **Output Data:** OPD Invoice (`INV-XXXX-XXXX`), Formatted thermal or A4 bill printout.
- **Connected Modules:** PatientRegistration, OPDChargesMaster, OPDChargesProfile, BillPreview.
- **API Dependencies:** `patientApi.createBill()`, `patientApi.getPatients()`, `masterApi.opdChargeApi.getCharges()`.
- **JSON Dependencies:** `bills.json`, `patients.json`, `opd_charges.json`.
- **Operations:** Add bill item, apply charge profile, calculate taxes/discounts, commit invoice, launch print modal.

---

### MOD-15: Doctor Master
- **Component File:** `frontend/src/components/DoctorMaster/DoctorMaster.tsx`
- **Route:** `/doctor-master`
- **Purpose:** Hospital consultant registry, visiting specialist profiles, degrees, departments, and consultation fee schedules.
- **User Roles:** Administrator, HR / Medical Supt.
- **Entry Points:** Sidebar "Doctor Master".
- **Input Data:** Doctor Name, Title (Dr., Mr., Mrs.), Doctor Type (Hospital / Reference / Both), Degree, Speciality, Department, Registration Number, Mobile, Consultation Fee, Follow-up Fee, Status (Active / Inactive).
- **Output Data:** Master doctor records (`DOC-XXXXXX`) consumed by all clinical selection dropdowns.
- **Connected Modules:** PatientRegistration, PatientHistory, DrVisitProcedure, IndoorOption, EchoReport.
- **API Dependencies:** `masterApi.doctorApi.getDoctors()`, `createDoctor()`, `updateDoctor()`, `deleteDoctor()`.
- **JSON Dependencies:** `doctors.json`.
- **Operations:** Register doctor, update fees/qualifications, soft-deactivate, format names with standard prefix.

---

### MOD-16: Medicine Master
- **Component File:** `frontend/src/components/MedicineMaster/MedicineMaster.tsx`
- **Route:** `/medicine-master`
- **Purpose:** Hospital formulary and pharmacy catalog management.
- **User Roles:** Pharmacist, Administrator.
- **Entry Points:** Sidebar "Medicine Master".
- **Input Data:** Brand Name, Generic Name, Medicine Group, Dosage Form (Tablet, Syrup, Injection, Ointment, Drops), Strength, Frequency default, Unit Price, Stock Quantity, Reorder Level.
- **Output Data:** Pharmacy catalog items (`MED-XXXXXX`) consumed by Patient History Rx prescriptions.
- **Connected Modules:** PatientHistory, InpatientBill.
- **API Dependencies:** `masterApi.medicineApi.getMedicines()`, `createMedicine()`, `updateMedicine()`, `deleteMedicine()`.
- **JSON Dependencies:** `medicines.json`.
- **Operations:** Add drug, update pricing and stock, search formulary, filter by dosage form.

---

### MOD-17: 2D Echo Report (Cardiology)
- **Component File:** `frontend/src/components/EchoReport/EchoReport.tsx`
- **Route:** `/echo-report`
- **Purpose:** Specialized diagnostic 2D Echocardiography study documentation, cardiac dimensional measurements, and hemodynamics.
- **User Roles:** Cardiologist, Sonologist, Echo Technician.
- **Entry Points:** Sidebar "Echo Report".
- **Input Data:** Patient Selection, Study Date, Referring Doctor, Measurements: LVIDd, LVIDs, IVSd, LVPWd, Left Atrium, Aorta, Ejection Fraction (EF %), Fractional Shortening (FS %), Valve findings (Mitral, Aortic, Tricuspid, Pulmonary), Doppler velocities, Diagnostic Conclusion.
- **Output Data:** Echo Report record (`ECHO-XXXXXX`), Branded 2-page vector cardiology PDF report.
- **Connected Modules:** PatientRegistration, DoctorMaster.
- **API Dependencies:** `echoReportApi.getReports()`, `createReport()`, `finalizeReport()`.
- **JSON Dependencies:** `echo_reports.json`, `patients.json`, `doctors.json`.
- **Operations:** Record measurements, calculate ejection fraction, lock/finalize report, download vector PDF.

---

### MOD-18: Investigation Ordered
- **Component File:** `frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx`
- **Route:** `/investigation-ordered`
- **Purpose:** Diagnostic laboratory and imaging test requisition and tracking.
- **User Roles:** Lab Technician, Radiologist, OPD/IPD Doctor.
- **Entry Points:** Sidebar "Investigation Ordered", order trigger from `/patient-history`.
- **Input Data:** Patient UHID, Investigation Name, Category (Pathology, Radiology, Cardiology), Order Date, Sample Status (Ordered, Sample Collected, In Progress, Completed).
- **Output Data:** Investigation order record (`INV-XXXXXX`).
- **Connected Modules:** PatientHistory, InpatientBill.
- **API Dependencies:** `clinicalApi.investigationApi.getInvestigations()`, `createInvestigation()`.
- **JSON Dependencies:** `investigations.json`, `patients.json`.
- **Operations:** Order test, update processing status, associate test charges to billing.

---

### MOD-19: Operation Theater (OT) Entry
- **Component File:** `frontend/src/components/OtEntry/OtEntry.tsx`
- **Route:** `/ot-entry`
- **Purpose:** Surgical procedure documentation, lead and assistant surgeon logging, anesthesia details, and OT charges.
- **User Roles:** Surgeon, OT Nurse, Anesthetist.
- **Entry Points:** Sidebar "OT Entry", link from `/indoor-option`.
- **Input Data:** Inpatient Admission ID, Surgery Date, Start/End Time, Procedure Name, Operation Group, Lead Surgeon, Assistant Surgeon, Anesthetist, Anesthesia Type, Pre-op / Post-op Diagnosis, OT Charges.
- **Output Data:** Surgical record (`OT-XXXXXX`), Inpatient ledger surgical charge item.
- **Connected Modules:** IndoorOption, OperationGroupMaster, DoctorMaster, InpatientBill.
- **API Dependencies:** `hospitalApi.otApi.getOtEntries()`, `createOtEntry()`.
- **JSON Dependencies:** `ot_entries.json`, `admissions.json`, `doctors.json`.
- **Operations:** Log surgical case, attribute surgeons, post surgical fee to patient bill.

---

### MOD-20: Medical, Death & MLC Certificates
- **Component Files:**
  - `frontend/src/components/MedicalCertificate/MedicalCertificate.tsx` (`/medical-certificate`)
  - `frontend/src/components/DeathCertificate/DeathCertificate.tsx` (`/death-certificate`)
  - `frontend/src/components/MlcCertificate/MlcCertificate.tsx` (`/mlc-certificate`)
  - `frontend/src/components/CertificateTemplate/CertificateTemplate.tsx` (`/certificate-template`)
- **Purpose:** Issuance and printing of formal medico-legal and hospital certificates.
- **User Roles:** Medical Officer, Administrative Clerk.
- **Entry Points:** Sidebar "Medical Certificate", "Death Certificate", "MLC Certificate".
- **Input Data:** Patient UHID, Certificate Type, Diagnosis / Cause of Death / Police Station info, Issue Date, Authorized Doctor.
- **Output Data:** Certificate record (`CERT-XXXXXX`), Formatted legal document with official seal.
- **Connected Modules:** PatientRegistration, DoctorMaster.
- **API Dependencies:** `clinicalApi.certificateApi.getCertificates()`, `createCertificate()`.
- **JSON Dependencies:** `certificates.json`, `patients.json`.
- **Operations:** Draft certificate, populate demographics, commit to ledger, print formal document.

---

### MOD-21: OPD Charges Master & Profile
- **Component Files:**
  - `frontend/src/components/OPDChargesMaster/OPDChargesMaster.tsx` (`/opd-charges-master`)
  - `frontend/src/components/OPDChargesProfile/OPDChargesProfile.tsx` (`/opd-charges-profile`)
  - `frontend/src/components/OPDPatientCategory/OPDPatientCategory.tsx` (`/opd-patient-category`)
- **Purpose:** Master configuration for outpatient service heads, package bundles, and billing categories.
- **User Roles:** Administrator, Billing Supervisor.
- **Entry Points:** Sidebar Master Data links.
- **Input Data:** Charge Head Name, Group, Rate, Package Profile Name, Included Services, Category Name.
- **Output Data:** Configured charge records consumed by OPD Billing.
- **Connected Modules:** Billing.
- **API Dependencies:** `masterApi.opdChargeApi`, `opdProfileApi`.
- **JSON Dependencies:** `opd_charges.json`, `opd_profiles.json`.
- **Operations:** Define standard fees, bundle test profiles, set priority order.

---

### MOD-22: Report Template Master
- **Component File:** `frontend/src/components/ReportTemplate/ReportTemplate.tsx`
- **Route:** `/report-template`
- **Purpose:** Pre-configured diagnostic report narratives and examination templates (e.g., USG Abdomen, Chest X-ray, Discharge Advice).
- **User Roles:** Radiologist, Consultant Doctor.
- **Entry Points:** Sidebar "Report Template".
- **Input Data:** Group Name, Template Name, Report Header, Department, Detailed Body Text.
- **Output Data:** Reusable clinical text templates (`TMPL-XXXXXX`).
- **Connected Modules:** PatientHistory, EchoReport.
- **API Dependencies:** `masterApi.reportTemplateApi.getReportTemplates()`, `createReportTemplate()`.
- **JSON Dependencies:** `report_templates.json`.
- **Operations:** Create clinical text blocks, edit macros, load into consultation notes.

---

### MOD-23: Hospital Infrastructure & Directory
- **Component Files:**
  - `frontend/src/components/ContactList/ContactList.tsx` (`/contact-list`)
  - `frontend/src/components/IntercommDisplay/IntercommDisplay.tsx` (`/intercomm-display`)
  - `frontend/src/components/DepartmentMaster/DepartmentMaster.tsx` (`/department-master`)
  - `frontend/src/components/InsuranceCompanyMaster/InsuranceCompanyMaster.tsx` (`/insurance-company-master`)
- **Purpose:** Institutional internal directory, department phone extensions, and TPA insurance providers.
- **User Roles:** All Hospital Staff.
- **Entry Points:** Sidebar Infrastructure links.
- **Input Data:** Contact Name, Department, Extension, Mobile, TPA Name, Insurance Code.
- **Output Data:** Hospital directory list and claim references.
- **JSON Dependencies:** `contacts.json`, `departments.json`, `insurance_companies.json`.
- **Operations:** Search extensions, lookup department head, configure TPA billing profiles.

---

### MOD-24: Daily Reporting Dashboard
- **Component File:** `frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx`
- **Route:** `/today-report-dashboard`
- **Purpose:** Centralized operational overview of daily hospital throughput.
- **User Roles:** Hospital Administrator, Medical Director.
- **Entry Points:** Sidebar "Today Report Dashboard".
- **Input Data:** Today's Date.
- **Output Data:** Daily admissions counter, OPD consultations counter, Bed occupancy rate %, Daily cash collection sum.
- **Connected Modules:** PatientRegistration, IndoorOption, Billing.
- **JSON Dependencies:** `patients.json`, `admissions.json`, `bills.json`.
- **Operations:** Aggregate daily metrics across entities, render operational summary.

