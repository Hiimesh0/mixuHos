# FORENSIC AUDIT REPORT 03: PAGE-BY-PAGE FUNCTIONAL AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Granular Inspection of Every Active Page, Form, Table, Modal, and Workflow Integration  

---

## 1. Operational Classification Methodology

Every module in the application was evaluated across 6 criteria:
1. **Initial Mount & Data Fetch**: Does the component load data from Django REST / JSON without console exceptions?
2. **Form Interaction & Two-Way Binding**: Do input fields, selects, datepickers, and checkboxes update component state properly?
3. **Validation & Business Logic**: Are mandatory fields enforced with user-facing alerts before submission?
4. **Backend Persistence**: Does clicking "Save" or "Update" write changes persistently to `backend/data/*.json`?
5. **Table Controls & Search**: Do live search queries, category filters, and pagination slice records correctly?
6. **Print & PDF Generation**: Does the print button open an accurate, professionally formatted document without browser layout distortions?

---

## 2. Page-by-Page Forensic Status Breakdown

### Group A: Top Nav / Working Modules (Primary Modules)

#### 1. Patient Registration (`/patient-registration`) — **Status: Fully Functional**
- **Forms**: Extensive demographics form (UHID, Salutation, Name, DOB, Age/AgeUnit, Gender, Marital Status, Mobile, Email, Full Address, City, Pincode, Blood Group, Guardian, Aadhar, Category, Doctor, Room, Insurance, Referral).
- **Search & Auto-Fill**: Real-time search by UHID, patient name, and mobile number. Selecting a patient automatically populates form fields in read/edit mode.
- **Barcodes & Camera**: Integrated `BarcodeCameraModal.tsx` activates device webcam to scan physical patient barcodes/QR codes.
- **Persistence**: Writes directly to `backend/data/patients.json` (58 patients stored) via `patientApi.createPatient()` and `updatePatient()`.
- **Printing**: Integrated with `patientStickerGenerator.ts` (A4 sticky labels with Code128 barcodes) and `patientBillGenerator.ts`.

#### 2. Patient History (`/patient-history`) — **Status: Partially Functional (Routing Defect)**
- **Intended Purpose**: Consultation encounter notes, clinical symptoms, diagnosis, vitals, prescriptions, and follow-up advice.
- **Observed Behavior**: `App.tsx` routes `/patient-history` to `PatientRegistrationList.tsx` instead of `PatientHistory.tsx`. Users clicking "Patient History" in the sidebar see the patient master table instead of consultation encounter notes! The actual consultation notes component is tucked away under `/clinical-notes-template`.

#### 3. Doctor Master (`/doctor-master`) — **Status: Fully Functional**
- **Forms**: Comprehensive doctor profiling (Doctor ID, Title, Name, Degree, Department, Specialization, Medical Council Reg No, Hospital Association, Birth Date, Mobile, Phone, Email, Address, City, Pincode, OPD Consultation Fee, Emergency Fee, Inpatient Round Fee, OT Charges, Active Toggle).
- **Persistence**: Writes to `backend/data/doctors.json` (12 doctors stored) via `doctorApi`.
- **Navigation Controls**: Next, Previous, First, and Last record navigation buttons function properly across the doctor array.
- **Printing**: `doctorPrintGenerator.ts` generates structured doctor directory and credential prints.

#### 4. Medicine Master (`/medicine-master`) — **Status: Fully Functional**
- **Forms**: Formulary management (Item ID, Brand Name, Generic Formulation, Category, Dosage Form, Strength, Unit of Measure, Manufacturer, Purchase Price, MRP, Selling Price, Min Stock, Reorder Level, HSN Code, GST %, Active Toggle).
- **Persistence**: Writes to `backend/data/medicines.json` (35 formulary items stored) via `medicineApi`.
- **Printing**: `medicinePrintGenerator.ts` prints categorized pharmacy stock catalogues.

#### 5. Report Template (`/report-template`) — **Status: Fully Functional**
- **Forms**: Diagnostic report builder (Template ID, Group Name, Template Title, Header, Rich Text Body, Footer, Normal Value Ranges).
- **Persistence**: Writes to `backend/data/report_templates.json` (5 diagnostic templates stored) via `reportTemplateApi`.
- **Printing**: `reportTemplatePrintGenerator.ts` provides A4 preview modal with instant print dispatch.

#### 6. Echo Report (`/echo-report`) — **Status: Fully Functional**
- **Forms**: Exhaustive 2D Echocardiography study with quantitative Doppler parameters (LVIDd, LVIDs, EF %, IVS, PW, Aortic Root, LA Dimension, RWMA, Valvular assessments for Mitral, Aortic, Tricuspid, Pulmonary, Pericardial space, and Clinical Conclusion).
- **Persistence**: Writes to `backend/data/echo_reports.json` (12 echocardiography records stored) via `echoReportApi`.
- **Printing**: `echoReportPrintGenerator.ts` generates hospital-branded cardiac reports with patient watermarks.

---

### Group B: Inpatient Operations & Clinical Care

#### 7. Indoor Register / Inpatient Admission (`/indoor-register`) — **Status: Fully Functional**
- **Forms**: Inpatient admission processing (IPD No, UHID, Patient Demographics, Admission Date/Time, Ward, Bed Allocation, Admitting Doctor, Reference Doctor, Insurance TPA, Provisional Diagnosis, Initial Advance Deposit).
- **Persistence**: Writes to `backend/data/admissions.json` (18 admissions stored) and triggers automatic bed state updates via `admissionApi`.
- **Printing**: `universalPrintGenerator.openAdmissionPrint()` produces standard hospital admission consent sheets.

#### 8. Indoor Option (`/indoor-option`) — **Status: UI-Only Shell (Defect P1)**
- **Observed Behavior**: The page renders a decorative top header displaying hardcoded `--` placeholders and a 4-group grid containing 20 `ActionCard` components.
- **Defect**: The `ActionCard` component does not accept an `onClick` or `to` prop. Every button is an inert `<button className={styles.actionCard}>` without click handlers. Clicking any card produces zero response.

#### 9. Indoor Summary Chart (`/indoor-summary`) — **Status: Functional with Navigation Defect**
- **Features**: Live hospital bed and patient census dashboard showing admitted IPD patients, bed assignments, LOS (Length of Stay), and attending physicians.
- **Defect**: The row action menu calls `navigate('/deposit')` when the user selects "Deposit Entry". Because the route is `/deposit-entry`, clicking this button causes a wildcard redirect to `/patient-registration`.

#### 10. Inpatient Bill (`/inpatient-bill`) — **Status: Broken / Phantom Save (Defect P0)**
- **Features**: Bed-day charge calculations, doctor round fees, OT surgical fees, investigations, pharmacy charges, and deposit deductions.
- **Critical Defect**: The "Save Bill" button calls `await (patientApi as any).createBill(currentBillRecord)`. `patientApi` does NOT export a `createBill` function. The unhandled exception is caught by an empty `catch` block that presents a deceptive green alert banner saying *"Bill saved locally"*, while NO data is written to `bills.json`, Django, or `localStorage`!

#### 11. Inpatient Receipt (`/inpatient-receipt`) — **Status: Functional with Navigation Defect**
- **Features**: Generates official stamped payment receipts for IPD advances, deposits, and bill settlements.
- **Persistence**: Successfully writes receipts to `backend/data/deposits.json` via `depositApi.createDeposit()`.
- **Defect**: The "Return to Summary Chart" button calls `navigate('/indoor-summary-chart')` instead of `/indoor-summary`, causing a wildcard redirect.

#### 12. Discharge Card (`/discharge-card`) — **Status: Fully Functional**
- **Features**: Clinical discharge workflow (Discharge Date/Time, Final Diagnosis, Condition at Discharge, Hospital Course Summary, Investigations Summary, Operative Notes, Take-Home Discharge Medications, Follow-up Advice).
- **Persistence**: Writes to `backend/data/discharges.json` (10 discharges stored) and automatically vacates the assigned bed in `beds.json`.
- **Printing**: `openDischargePrint()` produces comprehensive A4 discharge summaries.

#### 13. Dr. Visit & Procedure (`/dr-visit-procedure`) — **Status: Fully Functional**
- **Features**: Inpatient clinical rounds log (Visit Date/Time, Attending Doctor, Visit Type / Bedside Procedure, Billing Amount, Clinical Progress Notes).
- **Persistence**: Writes to `backend/data/dr_visits_procedures.json` (22 entries stored) via `drVisitProcedureApi`.

#### 14. OT Entry / Operation Theatre (`/ot-entry`) — **Status: Fully Functional**
- **Features**: Surgical procedure logs (OT No, Date, Time In/Out, Operation Group, Procedure Title, Lead Surgeon, Assistant Surgeon, Anesthetist, Anesthesia Type, Pre-op & Post-op Diagnoses, OT Charges).
- **Persistence**: Writes to `backend/data/ot_entries.json` (12 entries stored) via `otApi`.

#### 15. Investigation Ordered (`/investigation-ordered`) — **Status: Fully Functional**
- **Features**: Diagnostic orders for OPD/IPD patients (Order Date, Priority, Clinical Dept, Investigation Tests, Referring Doctor, Clinical Notes, Specimen Details).
- **Persistence**: Writes to `backend/data/investigations.json` (27 diagnostic records stored) via `investigationApi`.

#### 16. Room Status & Bed Board (`/room-status`) — **Status: Fully Functional**
- **Features**: Visual bed management grid color-coded by occupancy status (Green: Vacant, Red: Occupied, Yellow: Maintenance).
- **Integrity Note**: Displays current admissions accurately, though Bed `SEMI-101` exhibits flag desynchronization in `beds.json`.

#### 17. Room Charges (`/room-charges`) — **Status: Fully Functional**
- **Features**: Tabular breakdown of daily ward room rates, nursing charges, and bed occupancy days.

#### 18. Operation Charges (`/operation-charges`) — **Status: Fully Functional**
- **Features**: Comprehensive surgical pricing and surgeon compensation ledger.

---

### Group C: Billing, Finance & Masters

#### 19. Billing / OPD Billing Register (`/billing`) — **Status: Functional with Inert UI Element**
- **Features**: Patient lookup, service/test cart addition, item discounts, doctor referral allocation, payment modes, and invoice generation.
- **Persistence**: Writes to `backend/data/bills.json` (25 bills stored) via `patientApi.createOrGetPatientBill()`.
- **Defect**: Contains a yellow button labeled *"Delete Multiple Test By OTP Before Amount Received"* which has `cursor: default` and no `onClick` handler.

#### 20. Part Payment (`/part-payment`) — **Status: Fully Functional**
- **Features**: Intermediate IPD payment collector with real-time balance computation against total accrued charges and deposits.
- **Persistence**: Writes to `backend/data/deposits.json` via `depositApi.createDeposit()`.

#### 21. Deposit Entry (`/deposit-entry`) — **Status: Fully Functional**
- **Features**: Inpatient admission deposit log with mode of payment and transaction ID tracking.
- **Persistence**: Writes to `backend/data/deposits.json` (18 deposits stored) via `depositApi`.

#### 22. OPD Charges Master (`/opd-charges-master`) — **Status: In-Memory Only (Defect P2)**
- **Defect**: Operates exclusively on React `useState` initialized with 9 hardcoded items (`INITIAL_CHARGES`). Newly added charges or rate edits are lost on page refresh because there is no API call or backend JSON persistence.

#### 23. OPD Charges Profile (`/opd-charges-profile`) — **Status: In-Memory Only (Defect P2)**
- **Defect**: Operates exclusively on React `useState` initialized with mock profiles (`INITIAL_PROFILES`). Changes do not persist to backend JSON.

#### 24. Visit / Procedure Header Master (`/visit-procedure-header-master`) — **Status: In-Memory Only (Defect P2)**
- **Defect**: Operates on React `useState` initialized with 8 mock items (`INITIAL_HEADERS`). Changes do not persist to backend JSON.

#### 25. Standard Prescription Master (`/standard-prescription-master`) — **Status: Fully Functional**
- **Features**: Master regimen templates (e.g. Hypertension Protocol, Diabetes Starter Pack).
- **Persistence**: Writes to `backend/data/prescription_templates.json` (2 templates stored) via `prescriptionTemplateApi`.

#### 26. Advice Master (`/advice-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/advices.json` (4 advice templates stored) via `adviceApi`.

#### 27. Bed Master (`/bed-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/beds.json` (24 beds stored) via `bedApi`.

#### 28. Room Type Master (`/room-type-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/room_types.json` (5 room types stored) via `roomTypeApi`.

#### 29. Department Master (`/department-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/departments.json` (14 departments stored) via `departmentApi`.

#### 30. Operation Group Master (`/operation-group-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/operation_groups.json` (5 groups stored) via `operationGroupApi`.

#### 31. Insurance Company Master (`/insurance-company-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/insurance_companies.json` (5 TPA companies stored) via `insuranceCompanyApi`.

#### 32. Visiting Type Master (`/visiting-type-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/visiting_types.json` (5 types stored) via `visitingTypeApi`.

#### 33. Short Form Master (`/short-form-master`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/short_forms.json` (8 shorthand triggers stored) via `shortFormApi`.

#### 34. Contact List & Directory (`/contact-list`) — **Status: Fully Functional**
- **Persistence**: Writes to `backend/data/contacts.json` (6 contacts stored) via `contactApi`.

#### 35. Intercomm Display (`/intercomm-display`) — **Status: Functional with Navigation Defect**
- **Persistence**: Reads from `backend/data/contacts.json`.
- **Defect**: The "Exit / Back" button calls `navigate('/contacts')` instead of `/contact-list`, redirecting to `/patient-registration`.

#### 36. Today Report Dashboard (`/today-report-dashboard`) — **Status: Fully Functional**
- **Features**: Aggregates daily orders, pathology, radiology, and completed lab investigations.

#### 37. Certificates (Death, Medical, MLC, Template) — **Status: Fully Functional**
- **Modules**: `/death-certificate`, `/medical-certificate`, `/mlc-certificate`, `/certificate-template`.
- **Persistence**: All 4 certificate generators write to `backend/data/certificates.json` (17 records stored) via `certificateApi`.
- **Printing**: Integrated with `openCertificatePrint()` to output signed, formatted legal documents.

