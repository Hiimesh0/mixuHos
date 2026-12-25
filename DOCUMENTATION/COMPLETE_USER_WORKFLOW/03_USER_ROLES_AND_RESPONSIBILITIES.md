# 03 — USER ROLES AND OPERATIONAL RESPONSIBILITIES

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Operational Role Mapping, Departmental Boundaries, Task Ownership & Hand-Off Chains  
**Security Architecture Note**: **Unified Operator Session Model** (Explicit Forensic Verification)

---

## 1. System Role Architecture & Permissions Boundary

### Forensic Verification of Existing Codebase
A forensic audit of [`frontend/src/App.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/App.tsx) and backend views confirms that the current application **does not implement Role-Based Access Control (RBAC)**:
- There are no role tags stored in `mixu_auth_token` or JWT claims.
- Any operator who authenticates via [`/login`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Login/Login.tsx) receives unrestricted administrative access to all 53 routes and all 46 functional pages.
- While the software does not restrict screens by user login, real-world hospital accreditation (e.g., NABH, JCI) mandates that hospital personnel follow disciplined division of labor.

The following operational profiles define standard operating procedures (SOPs) for each hospital role operating the Mixu Infosystem application.

---

## 2. Departmental Role Specifications

### 2.1 Front Desk & Patient Registration Clerk
- **Primary Responsibility**: Patient intake, demographic entry, UHID issuance, barcode sticker printing, and OPD consultation queuing.
- **Dedicated Pages**:
  - [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx)
  - [`/patient-registration-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistrationList/PatientRegistrationList.tsx)
  - [`/contact-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ContactList/ContactList.tsx)
- **Actions Performed**:
  - Searches existing database using mobile number, name, UHID, or device camera barcode scan.
  - Enters mandatory patient demographics (Name, Age, Gender, Mobile, Doctor, City).
  - Clicks **Register / Save Patient** (or **Update Patient Record**).
  - Clicks **Print Sticker** to generate thermal barcode wristband/file sticker.
  - Clicks **Bill** button to generate initial OPD registration receipt.
- **Information Entered**: Patient full name, age, DOB, sex, mobile, address, emergency contact, consulting doctor, referral doctor, TPA mediclaim insurance details.
- **Information Received**: Auto-generated `UHID` (`UHID-XXXX`), registration timestamp, active admission flag.
- **Next Transition**: Hands patient printed sticker and OPD token; directs patient to the designated Consultant Doctor's OPD chamber.

---

### 2.2 Outpatient Department (OPD) Consultant Doctor
- **Primary Responsibility**: Clinical evaluation, symptom review, prescribing medicines, ordering diagnostic tests, and logging clinical advice.
- **Dedicated Pages**:
  - [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx)
  - [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx)
  - [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx)
  - [`/standard-prescription-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx)
- **Actions Performed**:
  - Enters UHID into `/patient-past-info` to review longitudinal medical history, prior admissions, past ECG/Echo reports, and lab results.
  - Records chief complaints, clinical examination findings, vitals, diagnosis, and prescription in `/patient-history`.
  - Dispatches pathology and radiology test orders via `/investigation-ordered`.
- **Information Entered**: Clinical notes, provisional diagnosis, drug prescriptions (name, dosage, frequency, days), pathology orders, follow-up date.
- **Information Received**: Prior lab values, past surgical history, drug allergy alerts.
- **Next Transition**:
  - If outpatient: Directs patient to **Billing/Cashier** for test/pharmacy payment.
  - If inpatient admission required: Issues Admission Slip; directs patient to **Inpatient Admission Desk**.

---

### 2.3 Inpatient Department (IPD) Admission Desk & Bed Manager
- **Primary Responsibility**: Admitting patients from OPD/Emergency, room/bed assignment, advance deposit collection, and IPD folder creation.
- **Dedicated Pages**:
  - [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx)
  - [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx)
  - [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx)
  - [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx)
- **Actions Performed**:
  - Checks live bed availability on `/room-status`.
  - Registers IPD admission on `/indoor-register` by linking patient UHID, assigning admitting consultant, ward (ICU, Semi-Special, Deluxe, General), and available bed.
  - System automatically updates target bed in `beds.json` to `status: Occupied`.
  - Navigates to `/deposit-entry` to record mandatory admission deposit.
  - Opens [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx) with the new `admId` to initialize the inpatient chart.
- **Information Entered**: UHID, admission date & time, ward, bed number, admitting doctor, diagnosis, deposit amount, payment mode.
- **Information Received**: System-generated `IPD No` (`IPD2627/XXXX`) and `Admission ID` (`ADM-XXXXXX`).
- **Next Transition**: Hands IPD folder to Nursing Staff; transfers patient to assigned ward bed.

---

### 2.4 Ward Nurse & Nursing Supervisor
- **Primary Responsibility**: Bedside vital monitoring, drug administration, nursing procedures (dressing, catheterization, IV cannulation), and doctor round documentation.
- **Dedicated Pages**:
  - [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx)
  - [`/room-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomCharges/RoomCharges.tsx)
  - [`/indoor-summary`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx)
- **Actions Performed**:
  - Opens `/dr-visit-procedure`, selects active patient from dropdown or Indoor Option.
  - Logs daily doctor visits and rounds made by consultants.
  - Logs bedside nursing procedures (e.g., *Ryle's Tube Insertion*, *Wound Dressing*, *Nebulization*), quantity, and charges.
  - Monitors bed days and nursing tariffs on `/room-charges`.
- **Information Entered**: Visit date, round type (Routine/Emergency), attending physician, procedure head, charge rate, clinical notes.
- **Information Received**: Cumulative visit/procedure charges tally for the patient.
- **Next Transition**: Continues daily inpatient charting until doctor issues discharge order.

---

### 2.5 Operation Theatre (OT) Coordinator & Surgeon
- **Primary Responsibility**: Surgical scheduling, pre-op verification, recording intra-operative details, surgeon/anesthesia logging, and post-op surgical recovery notes.
- **Dedicated Pages**:
  - [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx)
  - [`/operation-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationCharges/OperationCharges.tsx)
- **Actions Performed**:
  - Logs surgery date, start time, end time, and OT room number.
  - Assigns Primary Surgeon, Assistant Surgeon, Anesthesiologist, and Scrub Nurse.
  - Records Operation Name, Group (Minor, Major, Supra-Major), anesthesia type (General, Spinal, Local), and implant details.
  - Verifies OT charges automatically added to the patient's billing tally.
- **Information Entered**: Surgery name, surgical findings, implant serial numbers, staff IDs, surgical notes.
- **Information Received**: Pre-op clearance status and accumulated surgical tariffs.
- **Next Transition**: Shifts patient to Post-Op Recovery / ICU; alerts Ward Nurse.

---

### 2.6 Diagnostic & Echocardiography Specialist
- **Primary Responsibility**: Conducting cardiac ultrasound scans, computing hemodynamics, generating structured Echo reports, and releasing signed medical reports.
- **Dedicated Pages**:
  - [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx)
  - [`/today-report-dashboard`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx)
- **Actions Performed**:
  - Selects inpatient or outpatient record.
  - Inputs chambers & dimensions (LVIDd, LVIDs, EF %, FS %, IVSd, LVPWd, LA, Aorta).
  - Enters Doppler velocities (Mitral E/A ratio, Tricuspid regurgitation gradient, Pulmonary pressures).
  - Documents structured qualitative findings (Wall motion abnormalities, Valvular lesions, Pericardial effusion).
  - Finalizes and signs report; generates high-resolution A4 PDF document with institutional header.
- **Information Entered**: Numeric cardiac dimensions, ejection fraction, valve Doppler metrics, clinical impression.
- **Information Received**: Auto-calculated LV fractional shortening and stroke volume indices.
- **Next Transition**: Echo report attaches to patient's timeline (`/patient-past-info`); alerts Treating Cardiologist.

---

### 2.7 Hospital Billing Officer & Cashier
- **Primary Responsibility**: Auditing clinical charges, calculating room tariffs, applying authorized discounts, collecting payments, issuing receipts, and executing final settlements.
- **Dedicated Pages**:
  - [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx) (OPD)
  - [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx) (IPD)
  - [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx)
  - [`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx)
  - [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx)
- **Actions Performed**:
  - On `/inpatient-bill`, aggregates all line items: Bed Days × Rate, Doctor Rounds, Procedures, OT Charges, Medicine Bills, Lab Investigations.
  - Deducts advance deposits recorded in `deposits.json`.
  - Enters discount amount and mandatory **Discount Reason / Remarks**.
  - Generates final Invoice (`BILL-XXXXXX`).
  - Navigates to `/inpatient-receipt` or `/part-payment` to record payment (Cash, Card, NEFT, UPI, Insurance TPA).
  - Prints final itemized Hospital Bill and Official Receipt.
- **Information Entered**: Discount amounts, discount authorization notes, payment transaction ID, received amounts.
- **Information Received**: Total unbilled charges, deposit credit balance, net payable amount.
- **Next Transition**: Issues **Billing Clearance Slip** to Ward Nurse enabling discharge card generation.

---

### 2.8 Medical Records Department (MRD) Officer
- **Primary Responsibility**: Statutory medical certification, accident/trauma MLC records, death certification, and archiving inpatient clinical histories.
- **Dedicated Pages**:
  - [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx)
  - [`/medical-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicalCertificate/MedicalCertificate.tsx)
  - [`/mlc-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MlcCertificate/MlcCertificate.tsx)
  - [`/death-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DeathCertificate/DeathCertificate.tsx)
  - [`/certificate-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/CertificateTemplate/CertificateTemplate.tsx)
- **Actions Performed**:
  - Reviews final discharge card completed by attending doctor.
  - Issues Medico-Legal Certificates (`MLC-XXXXXX`) for road traffic accidents or assaults with police station references.
  - Generates Medical Fitness or Sick Leave certificates.
  - Issues statutory Death Certificate (`DC-XXXXXX`) documenting immediate, antecedent, and underlying cause of death.
- **Information Entered**: Police diary numbers, statutory identification marks, date/time of demise, cause of death codes.
- **Information Received**: Patient clinical timeline, treatment summary, post-mortem status.
- **Next Transition**: Archives physical and digital EMR record; dispatches statutory copies to government/police authorities.

---

### 2.9 Hospital Administrator & Systems Manager
- **Primary Responsibility**: Maintaining hospital master tariffs, adding/editing doctors, configuring room/bed inventories, and updating standard diagnostic templates.
- **Dedicated Pages**:
  - All 13 Master Catalog Pages (`/doctor-master`, `/medicine-master`, `/bed-master`, `/room-type-master`, `/opd-charges-master`, `/opd-charges-profile`, etc.)
- **Actions Performed**:
  - Registers new consultant doctors and sets their consultation and round fee tiers.
  - Adds new medicines and unit packaging into the formulary.
  - Configures new hospital wards, beds, and room daily tariffs.
  - Creates standardized discharge advice and prescription regimens.
- **Information Entered**: Doctor registration numbers, degrees, bed IDs, charge schedules, medicine compositions.
- **Information Received**: Active counts across all 28 JSON master tables.
- **Next Transition**: Maintains continuous hospital operational readiness.

