
## PART 1 — FRONT OFFICE & PATIENT REGISTRATION MODULES

---

### 1. Patient Registration
- **Route**: [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx)
- **Purpose**: Primary intake workstation for issuing new UHIDs, capturing patient demographics, managing contact addresses, recording TPA insurance info, printing thermal barcode wristbands, and generating initial consultation invoices.
- **Who uses it**: Receptionists, Front Desk Clerks, Patient Intake Officers, Emergency Registration Staff.
- **How to open it**:
  - Click **Patient Registration** under *Working Modules* in the main sidebar.
  - Or click the Mixu Emblem in the top navigation bar.
- **Prerequisites**: Doctor Master ([`/doctor-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DoctorMaster/DoctorMaster.tsx)) must be populated to allow selecting attending consultants.
- **Fields**:
  - `UHID`: Auto-generated unique patient number (read-only in new registration).
  - `Title`: Mr., Mrs., Ms., Dr., Master, Baby.
  - `First Name` & `Last Name`: Mandatory legal patient names.
  - `Age` & `Gender`: Mandatory physiological metrics.
  - `Birth Date`: Optional date picker; auto-computes age if selected.
  - `Blood Group`: A+, B+, AB+, O+, etc.
  - `Mobile Number`: Mandatory 10-digit primary telephone.
  - `Consulting Doctor`: Mandatory attending doctor selection.
  - `Address Accordion`: Address line 1, Area, City, Pin Code, District, State, Country.
  - `Demographics Accordion`: Reference By, Religion, Category (General/Trust/Staff), Case Type.
  - `Identification Accordion`: Aadhar No, PAN No, Mediclaim TPA Name, Policy No.
- **Buttons and actions**:
  - `Register / Save Patient`: Submits POST to `/api/patients/`, saves record in `patients.json`.
  - `Update Patient Record`: Submits PUT to `/api/patients/<uhid>/` when an existing patient is loaded.
  - `Register New Patient` / `Clear Form`: Resets form inputs to blank for a new patient.
  - `Lookup`: Executes query search by UHID, phone number, or patient name.
  - `Scan`: Activates device camera barcode video stream for barcode decoding.
  - `Upload QR`: File picker for decoding barcode images from gallery.
  - `Print Sticker`: Generates 50mm x 25mm thermal wristband/file sticker PDF.
  - `Bill`: Opens Dynamic Bill modal to charge consultation fee.
  - `View Patient Past History`: Navigates to `/patient-past-info?id=<uhid>`.
  - `List View`: Navigates to `/patient-registration-list`.
- **Next page**: Direct patient to Consulting Doctor's OPD chamber; or if urgent admission, to `/indoor-register`.
- **Alternative paths**: Open `/bill-preview` to reprint past receipts; open `/patient-past-info` to review timeline.
- **Data saved**: Appends or updates object in [`backend/data/patients.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/patients.json).
- **Related modules**: `/patient-registration-list`, `/patient-past-info`, `/billing`, `/doctor-master`.
- **Completion condition**: Top green banner displays: `✓ Patient registered successfully! UHID: UHID-XXXX`.
- **Common mistakes**:
  - Forgetting mandatory First Name or Consulting Doctor (form highlights input with red border).
  - Re-registering an existing patient under a second UHID instead of searching by phone number.

---

### 2. Patient Registration List
- **Route**: [`/patient-registration-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistrationList/PatientRegistrationList.tsx)
- **Purpose**: Full-screen searchable directory of all registered hospital patients with live status indicators, pagination, and one-click record loading.
- **Who uses it**: Front Office Managers, Medical Records Staff, Inpatient Admission Clerks.
- **How to open it**:
  - Click **List View** button on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
- **Prerequisites**: At least one patient registered in the system.
- **Fields**:
  - Search input: Real-time multi-attribute filter (matches UHID, Name, Mobile, City, Doctor).
  - Rows per page selector: 10, 25, 50, 100 rows.
- **Buttons and actions**:
  - `New Registration`: Navigates back to `/patient-registration` in blank registration mode.
  - Table Row Click / `Edit`: Loads selected patient directly into `/patient-registration` edit mode.
  - `View History`: Opens encounter history modal for that patient.
  - `Print Sticker`: Directly prints thermal barcode sticker.
  - `Previous` / `Next` Pagination buttons.
- **Next page**: Click a patient row to return to `/patient-registration` or `/patient-past-info`.
- **Alternative paths**: Export table or filter by active admitted patients.
- **Data saved**: Read-only view; does not mutate data.
- **Related modules**: `/patient-registration`, `/patient-past-info`.
- **Completion condition**: Desired patient record is located and selected.
- **Common mistakes**: Searching with misspelled names; use mobile number for exact matching.

---

### 3. Bill Preview
- **Route**: [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx)
- **Purpose**: High-resolution print-formatted A4 preview of outpatient consultation and procedural invoices with hospital emblem, tax breakdown, and signature blocks.
- **Who uses it**: Cashiers, Billing Clerks, Patients.
- **How to open it**:
  - Automatically launches when clicking **Print Bill (A4 PDF)** from `/billing` or `/patient-registration`.
  - Accessible via URL: `/bill-preview?id=<uhid>&billNo=<billNo>`.
- **Prerequisites**: An existing bill generated in `bills.json`.
- **Fields**: Displays rendered PDF document preview.
- **Buttons and actions**:
  - `Print Invoice`: Opens system print dialog (Ctrl+P).
  - `Download PDF`: Saves `.pdf` document to local device.
  - `Back to Registration`: Navigates back to `/patient-registration`.
- **Next page**: Hand printed invoice to patient; collect payment.
- **Alternative paths**: Navigate to `/billing` to modify line items if incorrect.
- **Data saved**: Read-only presentation engine.
- **Related modules**: `/billing`, `/patient-registration`, `/inpatient-bill`.
- **Completion condition**: Physical invoice printed or PDF exported.
- **Common mistakes**: Printing with browser default headers/footers enabled; uncheck "Headers and Footers" in print dialog.

---

## PART 2 — CLINICAL RECORDS, CONSULTATIONS & DIAGNOSTICS

---

### 4. Patient History
- **Route**: [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx) (and [`/clinical-notes-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx))
- **Purpose**: Inpatient and outpatient clinical charting workstation where doctors record vital signs, chief complaints, physical exam findings, systemic evaluation, clinical progress notes, and treatment orders.
- **Who uses it**: Attending Physicians, Resident Medical Officers (RMOs), Clinical Fellows.
- **How to open it**:
  - Click **Patient History** under *Working Modules* in the sidebar.
  - Or click **Card 13: Patient History** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Patient must be registered with a valid UHID.
- **Fields**:
  - `Select Patient`: Dropdown or search input to load target patient.
  - `Vitals Block`: Pulse (bpm), BP Systolic/Diastolic (mmHg), Temperature (°F), SpO2 (%), Respiration Rate, Weight (kg).
  - `Chief Complaints`: Symptoms and duration (e.g. *Shortness of breath on exertion x 4 days*).
  - `History of Present Illness`: Narrative clinical progression.
  - `Past Medical / Surgical History`: Hypertension, Diabetes, prior interventions.
  - `Systemic Examination`: Cardiovascular (CVS), Respiratory (RS), Central Nervous System (CNS), Per Abdomen (P/A).
  - `Provisional / Final Diagnosis`: Clinical diagnostic summary.
  - `Treatment Plan & Orders`: Daily orders for nursing staff.
- **Buttons and actions**:
  - `Save Clinical Note`: Submits clinical record and updates patient history timeline.
  - `Clear Note`: Resets input fields for a new note entry.
  - `Print Summary`: Generates formatted doctor consultation summary PDF.
- **Next page**: If tests needed, proceed to `/investigation-ordered`; if medicines needed, proceed to `/standard-prescription-master`.
- **Alternative paths**: Open `/patient-past-info` to cross-reference historical notes.
- **Data saved**: Appended into [`backend/data/patient_visits.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/patient_visits.json).
- **Related modules**: `/patient-past-info`, `/dr-visit-procedure`, `/investigation-ordered`.
- **Completion condition**: Green banner indicates note saved; note appears in the chronological list.
- **Common mistakes**: Documenting notes under wrong patient when multiple tabs are open; always verify the UHID badge before saving.

---

### 5. Patient Past Info
- **Route**: [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx)
- **Purpose**: Longitudinal clinical timeline aggregating all historic hospital episodes: previous IPD admissions, OPD encounters, lab pathology results, 2D Echo studies, and past billing records.
- **Who uses it**: Doctors, Surgeons, Nursing In-Charges, Medical Audit Staff.
- **How to open it**:
  - Click **View Patient Past History** on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
  - Or click **Card 2: Patient Past Info** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
  - Or navigate to `/patient-past-info?id=<uhid>`.
- **Prerequisites**: Patient UHID.
- **Fields**: Top patient selector and 5 deep-dive tabs:
  - `Overview Tab`: Summary cards of total admissions, total visits, total bills, and known allergies.
  - `Admissions Tab`: Table of all IPD admissions, dates, bed IDs, admitting doctors, and discharge summaries.
  - `OPD Visits Tab`: History of outpatient consultations and doctor notes.
  - `Diagnostics Tab`: Completed lab investigations and 2D Echo reports with view buttons.
  - `Billing History Tab`: Invoices, deposits, payment receipts, and balance history.
- **Buttons and actions**:
  - `Patient Dropdown / Search`: Switch active patient context.
  - `View Report`: Opens corresponding Echo report or lab test in modal.
  - `Print History Summary`: Generates comprehensive clinical dossier PDF.
- **Next page**: Return to active care module (`/dr-visit-procedure` or `/discharge-card`).
- **Alternative paths**: Directly navigate to any prior admission or invoice.
- **Data saved**: Read-only timeline dashboard.
- **Related modules**: `/patient-registration`, `/indoor-option`, `/echo-report`, `/inpatient-bill`.
- **Completion condition**: Full longitudinal medical background reviewed by physician.
- **Common mistakes**: Assuming an inpatient has zero records if opened without passing UHID in query string.

---

### 6. Doctor Master
- **Route**: [`/doctor-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DoctorMaster/DoctorMaster.tsx)
- **Purpose**: Central catalog for registering hospital doctors, consulting specialists, visiting surgeons, and anesthesiologists with registration numbers, department links, and standard consultation tariffs.
- **Who uses it**: Hospital HR, Medical Superintendents, System Administrators.
- **How to open it**: Click **Doctor Master** under *Working Modules* in the sidebar.
- **Prerequisites**: Department Master ([`/department-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepartmentMaster/DepartmentMaster.tsx)).
- **Fields**:
  - `Doctor ID`: Unique code (e.g. `DR-101`).
  - `Title` & `Doctor Name`: Dr. Nilesh Mahale.
  - `Degree / Qualifications`: MBBS, MD (Medicine), DM (Cardiology).
  - `Department`: Select from Department Master.
  - `Speciality`: General Medicine, Cardiology, Orthopedics, Pediatrics.
  - `Medical Registration No`: State Medical Council license number.
  - `OPD Consultation Charge`: Standard fee (e.g. Rs. 500).
  - `Emergency / Night Charge`: Emergency review fee (e.g. Rs. 800).
  - `Visiting Round Charge`: Inpatient daily round fee (e.g. Rs. 600).
  - `OT Charge / Surgeon Fee`: Standard surgical fee (e.g. Rs. 5,000).
  - `Active Status`: Active / Inactive toggle.
- **Buttons and actions**:
  - `Add Doctor` / `Save Doctor`: Creates or updates doctor record in `doctors.json`.
  - `Edit`: Loads selected doctor into editing form.
  - `Toggle Status`: Activates or deactivates doctor without deleting history.
- **Next page**: Proceed to `/medicine-master` or `/bed-master`.
- **Alternative paths**: Filter doctors by department or active status.
- **Data saved**: Appended or updated in [`backend/data/doctors.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/doctors.json).
- **Related modules**: `/patient-registration`, `/dr-visit-procedure`, `/ot-entry`, `/echo-report`.
- **Completion condition**: Doctor appears in active doctor dropdowns across the application.
- **Common mistakes**: Entering redundant "Dr." prefixes in name field (system normalizes this automatically via `doctorUtils.ts`).

---

### 7. Medicine Master
- **Route**: [`/medicine-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicineMaster/MedicineMaster.tsx)
- **Purpose**: Hospital pharmacy formulary management for maintaining drug names, generic molecules, dosage forms, strengths, manufacturers, and reorder levels.
- **Who uses it**: Chief Pharmacist, Medical Director, Clinical Pharmacologists.
- **How to open it**: Click **Medicine Master** under *Working Modules* in the sidebar.
- **Prerequisites**: None.
- **Fields**:
  - `Drug ID`: Unique code (e.g. `MED-001`).
  - `Brand Name`: e.g., *Augmentin 625mg*.
  - `Generic Molecule`: e.g., *Amoxicillin + Clavulanic Acid*.
  - `Dosage Form`: Tablet, Capsule, Syrup, Injection, IV Infusion, Ointment.
  - `Strength / Unit`: 625mg, 500mg, 1g, 100ml.
  - `Manufacturer / Brand`: Sun Pharma, Cipla, Torrent.
  - `Unit Price (Rs.)`: Retail price per strip/unit.
- **Buttons and actions**:
  - `Add Medicine`: Saves new drug entry into formulary.
  - `Edit`: Modifies dosage or pricing.
  - `Search Formulary`: Real-time filter by generic molecule or brand name.
- **Next page**: Proceed to `/standard-prescription-master`.
- **Alternative paths**: Bulk export or active status filtering.
- **Data saved**: Stored in [`backend/data/medicines.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/medicines.json).
- **Related modules**: `/standard-prescription-master`, `/discharge-card`, `/patient-history`.
- **Completion condition**: Medicine is selectable in prescription authoring dropdowns.
- **Common mistakes**: Entering brand names without generic composition, causing difficulty in therapeutic substitution.

---

### 8. Report Template
- **Route**: [`/report-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ReportTemplate/ReportTemplate.tsx)
- **Purpose**: Creating and configuring standardized reporting structures and default clinical text blocks for diagnostic investigations and sonography scans.
- **Who uses it**: Senior Radiologists, Pathologists, Sonographers.
- **How to open it**: Click **Report Template** under *Working Modules* in the sidebar.
- **Prerequisites**: None.
- **Fields**:
  - `Template ID` & `Template Title`: e.g., *Normal Adult 2D Echocardiography*.
  - `Modality / Category`: Ultrasound, Echo, Pathology, Radiology.
  - `Header Text`: Standardized clinical preamble.
  - `Body / Findings Template`: Structured anatomical checklist and default findings.
  - `Default Impression`: Standard conclusion text.
- **Buttons and actions**:
  - `Save Template`: Stores template in `report_templates.json`.
  - `Load Sample`: Fills sample normal structure.
- **Next page**: Proceed to `/echo-report` to utilize the template.
- **Alternative paths**: Clone template for pediatric or stress protocols.
- **Data saved**: Saved in [`backend/data/report_templates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/report_templates.json).
- **Related modules**: `/echo-report`, `/today-report-dashboard`.
- **Completion condition**: Template appears in template selector in `/echo-report`.
- **Common mistakes**: Hardcoding patient-specific details in institutional templates.

---

### 9. Echo Report (2D Echocardiography)
- **Route**: [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx)
- **Purpose**: Comprehensive cardiac ultrasound examination suite for recording M-Mode dimensions, calculating ejection fraction and fractional shortening, logging color Doppler hemodynamics, charting wall motion, and generating signed multi-page PDF reports.
- **Who uses it**: Cardiologists, Echo Technicians, Sonographers.
- **How to open it**:
  - Click **Echo Report** under *Working Modules* in the main sidebar.
  - Or click **Card 18: Echo Report** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Patient registration; Doctor Master (for signing cardiologist).
- **Fields**:
  - `Patient Context`: Select UHID (auto-populates Age, Sex, BSA).
  - `M-Mode Metrics`: LVIDd, LVIDs, EF (%), FS (auto-computed), IVSd, LVPWd, LA, Ao, RV, TAPSE.
  - `Doppler Hemodynamics`: Mitral E, Mitral A, E/A ratio, TR Velocity, PASP, Aortic Peak Velocity.
  - `Qualitative Evaluation`: Wall motion map across 16 segments, valve morphology, pericardial space.
  - `Clinical Impression`: Free-text or template-driven conclusion.
  - `Signing Doctor`: Attending cardiologist selector.
- **Buttons and actions**:
  - `Save Draft`: Saves progress without locking.
  - `Finalize Report & Lock`: Validates, generates ID (`ECHO-XXXXXX`), and locks from modification.
  - `Print PDF Report`: Generates institutional vector PDF report.
  - `New Report`: Clears form for next scan.
- **Next page**: Report automatically attaches to `/patient-past-info`; return to clinical ward.
- **Alternative paths**: Load pre-configured template from `/report-template`.
- **Data saved**: Stored in [`backend/data/echo_reports.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/echo_reports.json).
- **Related modules**: `/patient-past-info`, `/report-template`, `/today-report-dashboard`.
- **Completion condition**: Green banner indicates report finalized; PDF opens in new tab with doctor digital signature.
- **Common mistakes**: Entering systolic dimension larger than diastolic dimension (LVIDs > LVIDd); system validates against physiological impossibilities.

---

## PART 3 — INPATIENT OPERATIONS & THE INDOOR HUB

---

### 10. Dr. Visit & Procedure
- **Route**: [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx)
- **Purpose**: Daily inpatient logging workstation for consultant rounds, emergency reviews, and bedside nursing procedures (e.g. dressing, catheter, IV line) with real-time charge accumulation.
- **Who uses it**: Ward Nurses, Nursing Supervisors, Resident Doctors, Medical Billing Staff.
- **How to open it**:
  - Click **Dr. Visit & Procedure** under *Other Modules &rarr; Clinical Care* in the sidebar.
  - Or click **Card 10: Dr. Visit & Procedure** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Active inpatient admission in [`admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json).
- **Fields**:
  - `Inpatient Selector`: Dropdown of currently admitted patients with IPD and bed details.
  - `Date`: Date of clinical visit / procedure.
  - `Entry Type`: Doctor Visit / Bedside Procedure / Nursing.
  - `Doctor / Specialist`: Attending or visiting physician from `doctors.json`.
  - `Description / Service Head`: Name of service or procedure.
  - `Rate (Rs.)`, `Qty`, `Total Amount`: Financial tariff metrics.
  - `Remark / Notes`: Bedside clinical observation.
- **Buttons and actions**:
  - `+ + Dr. Visit`: Quick button pre-filling consultant round (Rate: Rs. 750, Qty: 1).
  - `+ + Procedure`: Quick button pre-filling bedside nursing procedure (Rate: Rs. 350, Qty: 1).
  - `Save Doctor Visit / Procedure`: Submits POST to `/api/dr-visits-procedures/`.
  - `Refresh`: Re-queries live admissions and visits.
- **Next page**: Continue daily inpatient charting, or return to `/indoor-option`.
- **Alternative paths**: Navigate to `/inpatient-bill` to verify accumulated visit charges.
- **Data saved**: Appended to [`backend/data/dr_visits_procedures.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/dr_visits_procedures.json) (`DVP-XXXXXX`).
- **Related modules**: `/indoor-option`, `/inpatient-bill`, `/doctor-master`, `/room-charges`.
- **Completion condition**: Visit row appears in table; top badge `Total Visits/Proc Charges: Rs. X,XXX.XX` increments.
- **Common mistakes**: Forgetting to select an inpatient from the top dropdown before entering details.

---

### 11. Investigation Ordered
- **Route**: [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx)
- **Purpose**: Pathology and radiology order tracking system managing specimen phlebotomy, analyzer status, quantitative result entry, and laboratory verification.
- **Who uses it**: Laboratory Technicians, Pathologists, Phlebotomists, Ward Nurses.
- **How to open it**:
  - Click **Investigation Ordered** in the sidebar.
  - Or click **Card 12: Investigation Ordered** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Patient registration with active UHID.
- **Fields**:
  - Search and filter bar (Department, Status: Pending / Sample Collected / Completed).
  - Inpatient / Outpatient selector.
  - Investigation panel multi-select (CBC, LFT, RFT, Lipid, Electrolytes, Urine, X-Ray).
  - Quantitative result fields per parameter with normal reference ranges.
- **Buttons and actions**:
  - `Order Investigation`: Dispatches new test order.
  - `Mark Sample Collected`: Changes status when blood/specimen is drawn.
  - `Save & Complete Report`: Records numerical values and finalizes report.
  - `Print Lab Report`: Generates formatted institutional laboratory report PDF.
- **Next page**: Results automatically attach to `/patient-past-info` for treating doctor review.
- **Alternative paths**: Forward critical alerts to treating consultant.
- **Data saved**: Stored in [`backend/data/investigations.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/investigations.json).
- **Related modules**: `/indoor-option`, `/patient-past-info`, `/today-report-dashboard`.
- **Completion condition**: Test status changes to `Completed` with green badge.
- **Common mistakes**: Releasing reports without pathologist review.

---

### 12. Indoor Register
- **Route**: [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx)
- **Purpose**: Formal inpatient admission portal where hospital beds are allocated, admitting consultants are assigned, admission agreements are documented, and IPD numbers are issued.
- **Who uses it**: Admission Desk Officers, Inpatient Coordinators, Ward In-Charges.
- **How to open it**:
  - Click **Indoor Register** in the sidebar.
  - Or click **Card 1: Indoor Register** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Patient registered on `/patient-registration`; Bed Master populated.
- **Fields**:
  - `Select Patient`: UHID lookup (auto-fills Name, Age, Sex, Contact).
  - `Admission Date & Time`: Timestamp of ward entry.
  - `Room Type`: General Ward, Semi-Special, Deluxe, ICU/ICCU.
  - `Bed Number`: Select from currently vacant beds in `beds.json`.
  - `Admitting Doctor`: Primary attending physician.
  - `Provisional Diagnosis`: Admitting clinical reason.
  - `Relative / Attendant Details`: Name, relationship, contact number.
- **Buttons and actions**:
  - `Save Inpatient Admission`: Creates admission (`ADM-XXXXXX`), sets bed to `Occupied`.
  - `Clear Form`: Resets fields for next admission.
  - `Print Admission Slip`: Generates admission face sheet PDF.
- **Next page**: Navigate to `/deposit-entry` to collect mandatory admission deposit.
- **Alternative paths**: Open `/room-status` to verify ward occupancy.
- **Data saved**:
  - Record added to [`backend/data/admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json).
  - Bed record mutated to `Occupied` in [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json).
- **Related modules**: `/room-status`, `/deposit-entry`, `/indoor-option`, `/bed-master`.
- **Completion condition**: IPD No (`IPD2627/XXXX`) generated; bed turns red (`Occupied`) on live board.
- **Common mistakes**: Attempting to allocate an already occupied bed; system blocks duplicate occupancy.

---

### 13. Indoor Option
- **Route**: [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx)
- **Purpose**: The central command cockpit for all inpatient hospital management. Provides 20 dedicated action cards categorized into 4 quadrants covering bedding, finance, clinical care, and discharge with seamless patient context forwarding.
- **Who uses it**: Ward Doctors, Nursing Supervisors, Billing Officers, Inpatient Coordinators.
- **How to open it**: Click **Indoor Option** under *Other Modules &rarr; Inpatient Operations* in the sidebar.
- **Prerequisites**: At least one active admitted patient.
- **Fields**:
  - Top Patient Selector: Dropdown showing all active admitted inpatients (`status: Admitted`).
  - Context Bar: Displays active IPD Number, UHID, Patient Name, Room Type, and Bed Number.
- **Buttons and actions**:
  - 20 Clickable Action Cards (Cards 1 to 20): Each card launches its corresponding module pre-loaded with the selected patient's identity via URL search parameters.
  - Top Refresh Button: Updates live inpatient census.
- **Next page**: Depends on card clicked (e.g., Card 10 &rarr; `/dr-visit-procedure`, Card 6 &rarr; `/inpatient-bill`, Card 16 &rarr; `/discharge-card`).
- **Alternative paths**: Switch active patient using the top selector dropdown.
- **Data saved**: Navigation and dispatch hub; does not mutate data directly.
- **Related modules**: All 20 linked modules across the inpatient care spectrum.
- **Completion condition**: Target inpatient module opened with correct patient context.
- **Common mistakes**: Clicking action cards without selecting a patient from the top dropdown.

---

### 14. Indoor Summary Chart
- **Route**: [`/indoor-summary`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx) (and `/indoor-summary-chart`)
- **Purpose**: Executive visual dashboard tracking live inpatient length of stay, day-by-day vital curves, running financial liability, and clinical milestone achievements.
- **Who uses it**: Clinical Directors, Nursing Supervisors, Attending Consultants.
- **How to open it**: Click **Indoor Summary** under *Inpatient Operations* in the sidebar.
- **Prerequisites**: Active inpatient admission.
- **Fields**: Select active admission to display longitudinal timeline metrics.
- **Buttons and actions**:
  - `Export Summary`: Generates PDF clinical chart.
  - `Quick Links`: Direct buttons jumping to `/discharge-card` or `/inpatient-bill`.
- **Next page**: Return to clinical ward operations.
- **Data saved**: Read-only analytics dashboard.
- **Related modules**: `/indoor-option`, `/patient-past-info`, `/dr-visit-procedure`.
- **Completion condition**: Complete multi-day hospitalization summary inspected.

---

### 15. Room Status
- **Route**: [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx)
- **Purpose**: Live graphical bed board displaying all 24 hospital beds organized across wards (General, Semi-Special, Deluxe, ICU/ICCU) with color-coded vacancy states (Green = Available, Red = Occupied, Yellow = Cleaning).
- **Who uses it**: Admission Officers, Emergency RMOs, Nursing In-Charges, Bed Managers.
- **How to open it**:
  - Click **Room Status** in the sidebar.
  - Or click **Card 3: Room Status** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Bed Master configured.
- **Fields**: Real-time visual grid showing Bed Code, Patient Name, IPD No, Daily Tariff.
- **Buttons and actions**:
  - `Filter by Ward`: Filter by General, Semi-Special, Deluxe, or ICU.
  - `Refresh`: Re-queries live occupancy status from backend.
- **Next page**: If vacant bed found, proceed to `/indoor-register` to assign patient.
- **Data saved**: Read-only visualization of [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json).
- **Related modules**: `/indoor-register`, `/bed-master`, `/indoor-option`.
- **Completion condition**: Bed availability verified before initiating admission.

---

### 16. Room Charges
- **Route**: [`/room-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomCharges/RoomCharges.tsx)
- **Purpose**: Inpatient room rent and nursing charge audit tool showing accumulated bed stay charges based on admission date, bed transfer history, and ward tariffs.
- **Who uses it**: Inpatient Billing Officers, Ward Supervisors.
- **How to open it**: Click **Room Charges** in the sidebar (or Card 4 on `/indoor-option`).
- **Prerequisites**: Active admission.
- **Fields**: Admission selector, daily charge audit table.
- **Buttons and actions**: `Recalculate`: Re-runs bed days algorithm against current system time.
- **Next page**: Proceed to `/inpatient-bill` to finalize billing.
- **Data saved**: Audit calculation view.
- **Related modules**: `/bed-master`, `/inpatient-bill`, `/room-status`.
- **Completion condition**: Bed charges verified for final bill aggregation.

---

### 17. OT Entry (Operation Theatre)
- **Route**: [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx)
- **Purpose**: Surgical operation logging suite for scheduling surgeries, recording primary surgeons, assistant surgeons, anesthesiologists, anesthesia type, surgical implants, and post-op recovery notes.
- **Who uses it**: Operation Theatre In-Charges, Surgeons, Anesthesiologists, Scrub Nurses.
- **How to open it**:
  - Click **OT Entry** in the sidebar.
  - Or click **Card 11: OT Entry** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Admitted inpatient; Doctor Master populated.
- **Fields**:
  - `Patient Context`: Select active admission.
  - `Surgery Date & Time`: Start time and End time (duration).
  - `Operation Name`: e.g., *Laparoscopic Cholecystectomy, Total Knee Replacement*.
  - `Operation Group`: Minor, Major, Supra-Major.
  - `Primary Surgeon` & `Assistant Surgeon`: Doctor selectors.
  - `Anesthesiologist`: Doctor selector.
  - `Anesthesia Type`: General (GA), Spinal (SA), Epidural, Local (LA).
  - `Implants / Prosthesis`: Mesh, Stent, Screws, Joint prosthesis serial numbers.
  - `Operative Notes`: Surgical findings, blood loss (ml), specimen sent for biopsy.
- **Buttons and actions**:
  - `Save OT Entry`: Appends surgical log to `ot_entries.json` (`OT-XXXXXX`).
  - `Print OT Notes`: Generates formal operative record PDF.
- **Next page**: Transfer patient to Post-Op Recovery / ICU; surgical tariffs feed into `/inpatient-bill`.
- **Data saved**: Stored in [`backend/data/ot_entries.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/ot_entries.json).
- **Related modules**: `/indoor-option`, `/operation-charges`, `/inpatient-bill`, `/doctor-master`.
- **Completion condition**: Surgical record finalized; OT row appears in surgical register.
- **Common mistakes**: Forgetting to record implant batch numbers for surgical traceability.

---

### 18. Operation Charges
- **Route**: [`/operation-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationCharges/OperationCharges.tsx)
- **Purpose**: Surgical tariff management for auditing surgeon remuneration, assistant charges, anesthesia fees, and OT equipment usage per surgical group.
- **Who uses it**: OT Billing Executives, Medical Accountants.
- **How to open it**: Click **Operation Charges** in the sidebar (or Card 9 on `/indoor-option`).
- **Prerequisites**: Operation Group Master configured.
- **Fields**: Surgical group selector, doctor fee scales, OT consumable tariffs.
- **Buttons and actions**: `Save Tariff`: Updates surgical charge structures.
- **Next page**: Verify in `/inpatient-bill`.
- **Data saved**: Stored in [`backend/data/operation_charges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/operation_charges.json).
- **Related modules**: `/ot-entry`, `/operation-group-master`, `/inpatient-bill`.
- **Completion condition**: Surgical prices verified for bill compilation.

---

### 19. Discharge Card
- **Route**: [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx)
- **Purpose**: Primary clinical discharge authoring workstation where doctors compile definitive diagnosis, clinical summary, hospital course, discharge medications, advice, warning signs, and follow-up review dates.
- **Who uses it**: Attending Physicians, Resident Medical Officers (RMOs), Clinical Coordinators.
- **How to open it**:
  - Click **Discharge Card** in the sidebar.
  - Or click **Card 16: Discharge Card** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Admitted inpatient; Advice Master populated.
- **Fields**:
  - `Patient Selector`: Pick active admission (auto-populates IPD, UHID, Bed, Admitting Doctor).
  - `Discharge Date & Time`: Moment of clinical discharge.
  - `Condition on Discharge`: Cured / Improved / Stable / DAMA / Referred / Expired.
  - `Final Diagnosis`: Definitive ICD-10 or clinical term.
  - `Hospital Course & Treatment Given`: Narrative of therapeutic response.
  - `Operative Findings`: Summary of surgical procedures performed.
  - `Discharge Medications`: Multi-drug table (Drug, Dosage, Food timing, Duration).
  - `Discharge Advice & Restrictions`: Standard instructions from `/advice-master`.
  - `Emergency Warning Signs`: Red flags requiring immediate hospital return.
  - `Follow-Up Date`: Scheduled review appointment.
- **Buttons and actions**:
  - `Save Discharge Card`: Writes summary to `discharges.json` (`DIS-XXXXXX`).
  - `Print Discharge Card (A4 PDF)`: Generates NABH-compliant multi-page institutional discharge card.
  - `Clear Form`: Resets fields.
- **Next page**: Direct patient family to `/inpatient-bill` for final financial settlement.
- **Alternative paths**: Issue `/medical-certificate` or `/mlc-certificate` if indicated.
- **Data saved**: Stored in [`backend/data/discharges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/discharges.json).
- **Related modules**: `/indoor-option`, `/inpatient-bill`, `/advice-master`, `/admissions.json`.
- **Completion condition**: Discharge card saved and printed; patient folder handed to billing desk.
- **Common mistakes**: Saving discharge card without follow-up review date or emergency contact instructions.

---

## PART 4 — BILLING, DEPOSITS, RECEIPTS & FINANCIAL SETTLEMENTS

---

### 20. Billing (OPD Billing Portal)
- **Route**: [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx)
- **Purpose**: Dedicated outpatient invoicing portal for compiling consultation fees, dressing charges, injections, ECG, and minor surgical procedures into official tax invoices.
- **Who uses it**: OPD Cashiers, Billing Clerks, Accounts Staff.
- **How to open it**: Click **Billing** under *Billing & Finance* in the sidebar.
- **Prerequisites**: Patient registered with UHID; OPD Charges Master configured.
- **Fields**:
  - `Patient Search / UHID`: Loads patient demographics.
  - `Consulting Doctor`: Attending physician.
  - `Service Line Items`: Multi-row selector for OPD services (Consultation, Dressing, ECG, Suturing) with Rate, Qty, and Amount.
  - `Discount (Rs. or %)`: Concession amount.
  - `Discount Remarks`: Mandatory justification for any discount entered.
  - `Payment Mode`: Cash, Debit/Credit Card, UPI, Net Banking.
  - `Amount Received`: Cash tendered by patient.
- **Buttons and actions**:
  - `+ Add Service Row`: Adds additional line item.
  - `Calculate Bill`: Tally gross, discount, and net payable.
  - `Save & Generate Bill`: Submits bill to `bills.json` (`BILL-XXXXXX`).
  - `Print Invoice`: Navigates to `/bill-preview` to print A4 invoice.
- **Next page**: Hand printed tax invoice to patient.
- **Alternative paths**: Open `/patient-past-info` to inspect prior payment history.
- **Data saved**: Appended to [`backend/data/bills.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/bills.json).
- **Related modules**: `/bill-preview`, `/opd-charges-master`, `/patient-registration`.
- **Completion condition**: Bill saved; invoice number issued; balance due is zero.
- **Common mistakes**: Entering discount without providing text in Discount Remarks.

---

### 21. Inpatient Bill
- **Route**: [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx)
- **Purpose**: Consolidated final inpatient invoicing suite that aggregates Bed Rent, Doctor Rounds, Bedside Procedures, OT Charges, and Lab Investigations, deducts advance deposits, and calculates net payable balance.
- **Who uses it**: Inpatient Billing Executives, Chief Accountants, Discharge Coordinators.
- **How to open it**:
  - Click **Inpatient Bill** in the sidebar.
  - Or click **Card 6: Inpatient Bill** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Admitted inpatient (`ADM-XXXXXX`); daily records in `dr_visits_procedures.json` and `beds.json`.
- **Fields**:
  - `Inpatient Selector`: Active admission selector (auto-populates IPD, UHID, Bed, Ward, Admission Date).
  - `Discharge Date & Time`: Calculates total billable bed days.
  - `Itemized Category Sections`:
    - Bed Charges: Bed Days × Daily Tariff.
    - Doctor Visits & Procedures: Tally from `dr_visits_procedures.json`.
    - Operation Theatre: Tally from `ot_entries.json` & `operation_charges.json`.
    - Diagnostics & Labs: Tally from `investigations.json`.
  - `Advance Deposits Deducted`: Automatically calculated from `deposits.json`.
  - `Discount Amount` & `Discount Remarks`: Concessions with mandatory reason.
  - `Net Balance Payable`: Final amount due from patient or TPA insurance.
- **Buttons and actions**:
  - `Recalculate Charges`: Refreshes live ledger from all backend storage tables.
  - `Save & Finalize Bill`: Issues Inpatient Invoice (`BILL-XXXXXX`).
  - `Print Inpatient Bill`: Generates comprehensive itemized multi-page statement.
- **Next page**: Proceed to `/inpatient-receipt` to collect payment.
- **Data saved**: Stored in [`backend/data/bills.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/bills.json).
- **Related modules**: `/indoor-option`, `/inpatient-receipt`, `/deposit-entry`, `/dr-visit-procedure`.
- **Completion condition**: Invoice finalized; balance handed to cashier.
- **Common mistakes**: Finalizing bill before ward nurse logs the final morning round.

---

### 22. Inpatient Receipt
- **Route**: [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx)
- **Purpose**: Official financial payment receipting portal for collecting cash, card, or UPI payments against generated inpatient bills and issuing hospital discharge clearance passes.
- **Who uses it**: Hospital Cashiers, Finance Executives.
- **How to open it**:
  - Click **Inpatient Receipt** in the sidebar.
  - Or click **Card 7: Inpatient Receipt** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Final Inpatient Bill generated on `/inpatient-bill`.
- **Fields**:
  - `Select Bill / Inpatient`: Dropdown of finalized invoices.
  - `Total Bill Amount`: Gross invoice value.
  - `Prior Deposits & Payments`: Amount already collected.
  - `Balance Due`: Current outstanding amount.
  - `Amount Received`: Current payment tendered.
  - `Payment Mode`: Cash, Credit Card, Debit Card, UPI, Cheque, TPA.
  - `Transaction Reference No`: UTR or Bank Auth code.
- **Buttons and actions**:
  - `Paid in Full`: Quick-fills exact remaining balance.
  - `Generate Receipt`: Saves financial receipt (`REC-XXXXXX`).
  - `Print Receipt`: Generates official stamped hospital money receipt PDF.
- **Next page**: Issue physical Billing Clearance Gate Pass to patient family.
- **Data saved**: Appended to [`backend/data/inpatient_receipts.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/inpatient_receipts.json).
- **Related modules**: `/inpatient-bill`, `/part-payment`, `/indoor-option`.
- **Completion condition**: Receipt issued; remaining balance reaches zero; gate clearance authorized.
- **Common mistakes**: Issuing receipt without recording UPI transaction UTR number.

---

### 23. Part Payment
- **Route**: [`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx)
- **Purpose**: Installment payment tracking ledger for monitoring multi-stage partial payments made by patients during lengthy hospital stays or high-cost surgical procedures.
- **Who uses it**: Hospital Cashiers, Credit Controllers.
- **How to open it**: Click **Part Payment** in the sidebar (or Card 8 on `/indoor-option`).
- **Prerequisites**: Active admission or generated bill with pending balance.
- **Fields**: Patient selector, original bill amount, prior payments list, current installment amount, payment mode, date, and cashier notes.
- **Buttons and actions**:
  - `Record Part Payment`: Appends installment to ledger.
  - `Print Installment Slip`: Issues intermediate payment receipt.
- **Next page**: Return to `/indoor-option` or proceed to `/inpatient-bill`.
- **Data saved**: Stored in [`backend/data/part_payments.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/part_payments.json).
- **Related modules**: `/inpatient-receipt`, `/inpatient-bill`, `/deposit-entry`.
- **Completion condition**: Installment credited; running balance updated.

---

### 24. Deposit Entry
- **Route**: [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx) (and `/deposit`)
- **Purpose**: Advance cash deposit collection workstation for securing initial admission deposits and mid-stay surgical advance payments before major procedures.
- **Who uses it**: Admission Desk Clerks, Cashiers, Emergency In-Charges.
- **How to open it**:
  - Click **Deposit Entry** in the sidebar.
  - Or click **Card 5: Deposit Entry** on [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx).
- **Prerequisites**: Admitted inpatient (`ADM-XXXXXX`).
- **Fields**:
  - `Inpatient Selector`: Dropdown of active admissions.
  - `Deposit Date & Time`: Timestamp of deposit collection.
  - `Deposit Amount (Rs.)`: Numerical advance amount (e.g. `15000`).
  - `Payment Mode`: Cash, UPI, Card, Net Banking.
  - `Transaction Reference`: UTR / Card Auth code.
  - `Remarks`: Reason for deposit (e.g. *Initial ICU admission deposit*).
- **Buttons and actions**:
  - `Save Deposit`: Submits POST to `/api/deposits/`, generates `DEP-XXXXXX`.
  - `Print Deposit Voucher`: Generates official stamped advance deposit receipt.
- **Next page**: Hand advance receipt to family; proceed to `/indoor-option`.
- **Data saved**: Appended to [`backend/data/deposits.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/deposits.json).
- **Related modules**: `/indoor-register`, `/inpatient-bill`, `/indoor-option`.
- **Completion condition**: Deposit voucher generated; amount automatically appears as credit on `/inpatient-bill`.
- **Common mistakes**: Recording an advance deposit as a bill receipt; deposits must be logged in `/deposit-entry` to correctly deduct from final bills.

---

## PART 5 — INPATIENT MASTER DATA CATALOGS

---

### 25. Standard Prescription Master
- **Route**: [`/standard-prescription-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx)
- **Purpose**: Pre-configuring standard multi-drug therapeutic regimens for common clinical diagnoses (e.g. *Post-Op Appendectomy, Acute Bronchitis, Hypertension Management, Type 2 Diabetes*).
- **Who uses it**: Chief Medical Officer, Consultant Doctors, Clinical Pharmacists.
- **How to open it**: Click **Standard Prescription Master** under *Master* in the sidebar.
- **Prerequisites**: Medicine Master ([`/medicine-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicineMaster/MedicineMaster.tsx)).
- **Fields**: Regimen Name, Diagnosis Category, Multi-drug list (Medicine name, Dosage, Timing, Food relation, Days).
- **Buttons and actions**: `Save Regimen`: Adds template to `prescription_templates.json`.
- **Next page**: Regimen becomes selectable in `/patient-history` and `/discharge-card`.
- **Data saved**: Stored in [`backend/data/prescription_templates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/prescription_templates.json).
- **Related modules**: `/medicine-master`, `/discharge-card`, `/patient-history`.
- **Completion condition**: Template available for 1-click prescribing.

---

### 26. Advice Master
- **Route**: [`/advice-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/AdviceMaster/AdviceMaster.tsx)
- **Purpose**: Maintaining a hospital catalog of routine discharge advice, postoperative lifestyle restrictions, wound care guidelines, and dietary instructions.
- **Who uses it**: Senior Nursing Officers, Clinical Quality Managers.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Advice Master**.
- **Prerequisites**: None.
- **Fields**: Advice Code, Advice Description (e.g. *Keep wound dry and clean; do not apply unprescribed creams*), Clinical Specialty (Surgery, Ortho, Cardio).
- **Buttons and actions**: `Add Advice`: Saves rule into `advices.json`.
- **Next page**: Advice items appear as checkboxes on `/discharge-card`.
- **Data saved**: Stored in [`backend/data/advices.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/advices.json).
- **Related modules**: `/discharge-card`.
- **Completion condition**: Standard advice available in discharge authoring.

---

### 27. Bed Master
- **Route**: [`/bed-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BedMaster/BedMaster.tsx)
- **Purpose**: Inpatient bed inventory management for configuring hospital beds, bed identification numbers, ward allocations, and baseline daily room tariffs.
- **Who uses it**: Hospital Operations Manager, Facilities Administrator.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Bed Master**.
- **Prerequisites**: Room Type Master ([`/room-type-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomTypeMaster/RoomTypeMaster.tsx)).
- **Fields**:
  - `Bed ID`: Unique identifier (e.g. `GEN-01`, `SEMI-101`, `DLX-201`, `ICU-01`).
  - `Room / Ward Name`: General Ward, Semi-Special, Deluxe, ICU/ICCU.
  - `Room Type`: Select category from Room Type Master.
  - `Daily Charge (Rs.)`: Daily room tariff (e.g. 1000, 2000, 3500, 5000).
  - `Active State`: Active / Maintenance.
- **Buttons and actions**: `Save Bed`: Appends or updates bed in `beds.json`.
- **Next page**: Verify new beds appear on `/room-status` live board.
- **Data saved**: Stored in [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json).
- **Related modules**: `/room-status`, `/indoor-register`, `/inpatient-bill`.
- **Completion condition**: Bed available for admission assignment in `/indoor-register`.
- **Common mistakes**: Creating bed codes with duplicate IDs; IDs must be strictly unique.

---

### 28. Operation Group Master
- **Route**: [`/operation-group-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationGroupMaster/OperationGroupMaster.tsx)
- **Purpose**: Classification of surgical interventions into difficulty and duration tiers (Minor, Major, Supra-Major, Complex) to standardize surgeon and anesthesia fee structures.
- **Who uses it**: Medical Superintendent, OT Administrator.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Operation Group Master**.
- **Prerequisites**: None.
- **Fields**: Group Code, Group Name (Minor, Major, Supra-Major), Description.
- **Buttons and actions**: `Add Group`: Stores group in `operation_groups.json`.
- **Next page**: Proceed to `/operation-charges`.
- **Data saved**: Stored in [`backend/data/operation_groups.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/operation_groups.json).
- **Related modules**: `/operation-charges`, `/ot-entry`.

---

### 29. Room Type Master
- **Route**: [`/room-type-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomTypeMaster/RoomTypeMaster.tsx)
- **Purpose**: Defining hospital room categories, baseline amenities, and billing rate bands across inpatient wards.
- **Who uses it**: Hospital Administrator.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Room Type Master**.
- **Prerequisites**: None.
- **Fields**: Room Type Code, Name (General Ward, Semi-Special, Deluxe, ICU), Base Daily Charge (Rs.).
- **Buttons and actions**: `Save Room Type`: Writes to `room_types.json`.
- **Next page**: Proceed to `/bed-master` to assign individual beds to this room type.
- **Data saved**: Stored in [`backend/data/room_types.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/room_types.json).
- **Related modules**: `/bed-master`, `/room-charges`, `/indoor-register`.

---

### 30. Visiting Type Master
- **Route**: [`/visiting-type-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/VisitingTypeMaster/VisitingTypeMaster.tsx)
- **Purpose**: Configuring physician round categories (Routine Daily Round, Specialist Consultation, Emergency Night Round, ICU Intensive Monitoring) and standard fee multipliers.
- **Who uses it**: Medical Superintendent.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Visiting Type Master**.
- **Prerequisites**: None.
- **Fields**: Visiting Type Code, Title, Default Fee Scale, Multiplier.
- **Buttons and actions**: `Save Visiting Type`: Updates `visiting_types.json`.
- **Next page**: Selectable during doctor round entry on `/dr-visit-procedure`.
- **Data saved**: Stored in [`backend/data/visiting_types.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/visiting_types.json).
- **Related modules**: `/dr-visit-procedure`, `/inpatient-bill`.

---

### 31. Visit Procedure Header Master
- **Route**: [`/visit-procedure-header-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/VisitProcedureHeaderMaster/VisitProcedureHeaderMaster.tsx)
- **Purpose**: Managing standardized service descriptions for common inpatient bedside procedures (e.g. *Consultant Round, Emergency Review, Foley Catheterization, Ryle's Tube Insertion, Wound Dressing, Central Line Placement*).
- **Who uses it**: Nursing Supervisor, Inpatient Billing In-Charge.
- **How to open it**: In the sidebar under *Master &rarr; IPD Master*, click **Visit Procedure Header Master**.
- **Prerequisites**: None.
- **Fields**: Header ID, Procedure Title, Category (Visit vs Procedure), Default Tariff (Rs.).
- **Buttons and actions**: `Add Service Head`: Writes to `visit_procedure_headers.json`.
- **Next page**: Headers appear in dropdowns on `/dr-visit-procedure`.
- **Data saved**: Stored in [`backend/data/visit_procedure_headers.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/visit_procedure_headers.json).
- **Related modules**: `/dr-visit-procedure`, `/inpatient-bill`.

---

## PART 6 — OUTPATIENT (OPD) MASTER DATA CATALOGS

---

### 32. OPD Patient Category
- **Route**: [`/opd-patient-category`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDPatientCategory/OPDPatientCategory.tsx)
- **Purpose**: Defining tariff categories for patient registration (e.g. *General, Hospital Staff, Senior Citizen, BPL / Trust, VIP*) and configuring automatic fee concessions or surcharge percentages.
- **Who uses it**: Front Office Manager, Accounts Controller.
- **How to open it**: In the sidebar under *Master &rarr; OPD Master*, click **OPD Patient Category**.
- **Prerequisites**: None.
- **Fields**: Category Code, Category Name, Discount Percentage, Description.
- **Buttons and actions**: `Save Category`: Stores rule in `charge_master.json`.
- **Next page**: Category selectable during registration on `/patient-registration`.
- **Data saved**: Stored in [`backend/data/charge_master.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/charge_master.json).
- **Related modules**: `/patient-registration`, `/billing`.

---

### 33. OPD Charges Master
- **Route**: [`/opd-charges-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDChargesMaster/OPDChargesMaster.tsx)
- **Purpose**: Price list management for outpatient diagnostic, minor procedural, and nursing clinical services (e.g. *General Consultation, Emergency Consultation, ECG, Injection, Abscess I&D, Suture Removal, Nebulization*).
- **Who uses it**: Billing In-Charge, Accounts Manager.
- **How to open it**: In the sidebar under *Master &rarr; OPD Master*, click **OPD Charges Master**.
- **Prerequisites**: None.
- **Fields**: Service Code, Service Name, Department, Standard Tariff (Rs.), Emergency Tariff (Rs.).
- **Buttons and actions**: `Add Service`: Appends service to `opd_charges.json`.
- **Next page**: Service heads populate the dropdown on `/billing` and the Registration Bill Card.
- **Data saved**: Stored in [`backend/data/opd_charges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/opd_charges.json).
- **Related modules**: `/billing`, `/patient-registration`, `/opd-charges-profile`.

---

### 34. Department Master
- **Route**: [`/department-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepartmentMaster/DepartmentMaster.tsx)
- **Purpose**: Maintaining the hospital's clinical and administrative department directory (e.g. *Cardiology, General Medicine, General Surgery, Orthopedics, Pediatrics, Gynecology, Radiology, Pathology*).
- **Who uses it**: Medical Superintendent, HR In-Charge.
- **How to open it**: In the sidebar under *Master &rarr; OPD Master*, click **Department Master**.
- **Prerequisites**: None.
- **Fields**: Department Code, Department Name, Head of Department (HOD), Floor / Wing Location.
- **Buttons and actions**: `Save Department`: Writes to `departments.json`.
- **Next page**: Departments populate doctor registration in `/doctor-master`.
- **Data saved**: Stored in [`backend/data/departments.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/departments.json).
- **Related modules**: `/doctor-master`, `/opd-charges-profile`.

---

### 35. Insurance Company Master
- **Route**: [`/insurance-company-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InsuranceCompanyMaster/InsuranceCompanyMaster.tsx)
- **Purpose**: Directory of authorized Third Party Administrators (TPAs) and private Mediclaim insurance providers (e.g. *Star Health, Bajaj Allianz, HDFC ERGO, ICICI Lombard, Medi Assist, Paramount TPA*).
- **Who uses it**: TPA Desk Executive, Mediclaim Coordinator.
- **How to open it**: In the sidebar under *Master &rarr; OPD Master*, click **Insurance Company Master**.
- **Prerequisites**: None.
- **Fields**: Company Code, Company Name, TPA Contact Person, Helpline Number, Pre-Authorization Email, Claim Settlement Portal URL.
- **Buttons and actions**: `Save Company`: Updates `insurance_companies.json`.
- **Next page**: Populates Mediclaim dropdown in `/patient-registration` and `/inpatient-bill`.
- **Data saved**: Stored in [`backend/data/insurance_companies.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/insurance_companies.json).
- **Related modules**: `/patient-registration`, `/inpatient-bill`.

---

### 36. OPD Charges Profile
- **Route**: [`/opd-charges-profile`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDChargesProfile/OPDChargesProfile.tsx)
- **Purpose**: Bundling common outpatient clinical services into specialty charge packages (e.g., *Executive Cardiac Health Checkup, Diabetic Screening Package, Antenatal First Trimester Panel*) with discounted package rates.
- **Who uses it**: Marketing Manager, Accounts In-Charge.
- **How to open it**: In the sidebar under *Master &rarr; OPD Master*, click **OPD Charges Profile**.
- **Prerequisites**: OPD Charges Master configured.
- **Fields**: Profile Name, Department, Multi-service selection table, Package Tariff (Rs.).
- **Buttons and actions**: `Save Profile`: Updates `opd_profiles.json`.
- **Next page**: Selectable during OPD billing on `/billing`.
- **Data saved**: Stored in [`backend/data/opd_profiles.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/opd_profiles.json).
- **Related modules**: `/billing`, `/opd-charges-master`.

---

## PART 7 — DIAGNOSTICS, CERTIFICATES, UTILITIES & SECURITY

---

### 37. Short Form Master
- **Route**: [`/short-form-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ShortFormMaster/ShortFormMaster.tsx)
- **Purpose**: Institutional dictionary of medical abbreviations and full clinical expansions (e.g. `CAD` &rarr; *Coronary Artery Disease*, `TLC` &rarr; *Total Leukocyte Count*, `HTN` &rarr; *Hypertension*).
- **Who uses it**: Clinical Typists, Medical Transcriptionists, Doctors.
- **How to open it**: In sidebar under *Diagnostics Report*, click **Short Form Master**.
- **Prerequisites**: None.
- **Fields**: Abbreviation string, Expanded clinical description.
- **Buttons and actions**: `Add Short Form`: Writes to `short_forms.json`.
- **Data saved**: Stored in [`backend/data/short_forms.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/short_forms.json).

---

### 38. Today Report Dashboard
- **Route**: [`/today-report-dashboard`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx)
- **Purpose**: Real-time diagnostic and operational census dashboard monitoring today's outpatient volume, active inpatient admissions, completed echo studies, pending lab investigations, and revenue tally.
- **Who uses it**: Medical Superintendent, Hospital Administrator, Duty RMO.
- **How to open it**: In sidebar under *Diagnostics Report*, click **Today Report Dashboard**.
- **Prerequisites**: Live transactions occurring in system.
- **Fields**: Date picker, metric cards (Total OPD, Active IPD, Echo Scans, Billed Amount).
- **Buttons and actions**: `Refresh Metrics`: Re-calculates statistics across all 28 JSON tables.
- **Data saved**: Real-time read-only analytical dashboard.

---

### 39. Death Certificate
- **Route**: [`/death-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DeathCertificate/DeathCertificate.tsx)
- **Purpose**: Statutory hospital death certificate authoring suite for recording immediate, antecedent, and underlying causes of death, time of demise, post-mortem status, and issuing official government-format death certificates.
- **Who uses it**: Attending Physicians, Medical Records Officers, Forensic In-Charges.
- **How to open it**: In sidebar under *Certificate*, click **Death Certificate**.
- **Prerequisites**: Registered patient or admitted inpatient.
- **Fields**:
  - `Patient Context`: Select deceased patient.
  - `Date & Exact Time of Death`: Legal timestamp.
  - `Immediate Cause of Death`: e.g., *Refractory Septic Shock*.
  - `Antecedent Cause`: e.g., *Severe Community Acquired Pneumonia*.
  - `Underlying Cause`: e.g., *Chronic Obstructive Pulmonary Disease with Type 2 Respiratory Failure*.
  - `Manner of Death`: Natural, Accidental, Homicidal, Suicidal, Pending Investigation.
  - `Post-Mortem Status`: Conducted / Not Indicated.
- **Buttons and actions**:
  - `Save Certificate`: Appends record (`DC-XXXXXX`) to `certificates.json`.
  - `Print Death Certificate`: Generates official institutional legal certificate with black mourning border.
- **Data saved**: Stored in [`backend/data/certificates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/certificates.json).
- **Common mistakes**: Documenting vague causes of death such as "Cardiopulmonary Arrest" without underlying etiology (prohibited by WHO ICD standards).

---

### 40. Medical Certificate
- **Route**: [`/medical-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicalCertificate/MedicalCertificate.tsx)
- **Purpose**: Generating formal medical leave certificates for sickness absenteeism, convalescence authorization, and fitness-to-resume-duty certificates for employers and academic institutions.
- **Who uses it**: Attending Physicians, RMOs.
- **How to open it**: In sidebar under *Certificate*, click **Medical Certificate**.
- **Prerequisites**: Registered patient.
- **Fields**: Patient UHID, Diagnosis, Recommended Absence Period (From Date to To Date), Fit-to-Resume Date.
- **Buttons and actions**: `Save & Print Certificate`: Writes to `certificates.json` and renders formal PDF.
- **Data saved**: Stored in [`backend/data/certificates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/certificates.json).

---

### 41. MLC Certificate (Medico-Legal Case)
- **Route**: [`/mlc-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MlcCertificate/MlcCertificate.tsx)
- **Purpose**: Authoritative statutory injury report generator for road traffic accidents, assaults, poisoning, burns, and industrial trauma required for police intimation and court testimony.
- **Who uses it**: Emergency Casualty Medical Officers (CMOs), Forensic Physicians.
- **How to open it**: In sidebar under *Certificate*, click **MLC Certificate**.
- **Prerequisites**: Patient registered; Case Type marked as `Medico-Legal (MLC)`.
- **Fields**:
  - `MLC Number`: Legal sequential number.
  - `Police Station Reference`: Jurisdictional police station and constable belt number.
  - `Brought By`: Relative, ambulance technician, or police escort.
  - `Physical Identification Marks`: Two permanent anatomical marks (e.g. *Scar on left forehead, black mole over right collarbone*).
  - `Injury Table`: Number, Anatomical site, Dimensions (Length x Width x Depth in cm), Injury Nature (Simple vs Grievous), Weapon/Cause (Blunt, Sharp, Thermal).
- **Buttons and actions**: `Save MLC Record` & `Print Formal MLC Certificate`.
- **Data saved**: Stored in [`backend/data/certificates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/certificates.json).
- **Common mistakes**: Forgetting to record mandatory two identification marks.

---

### 42. Certificate Template
- **Route**: [`/certificate-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/CertificateTemplate/CertificateTemplate.tsx)
- **Purpose**: Visual certificate designer for configuring custom institutional wording, borders, seals, and authority signature blocks.
- **Who uses it**: Hospital Administrator, Quality Coordinator.
- **How to open it**: In sidebar under *Certificate*, click **Certificate Template**.
- **Fields**: Template Name, Institution Sub-heading, Body wording variables (`{patient_name}`, `{uhid}`, `{diagnosis}`, `{dates}`), Signatory designation.
- **Buttons and actions**: `Save Template`.
- **Data saved**: Stored in [`backend/data/certificates.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/certificates.json).

---

### 43. Contact List
- **Route**: [`/contact-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ContactList/ContactList.tsx) (and `/contacts`)
- **Purpose**: Hospital emergency contact directory containing quick-dial telephone numbers for consultant doctors, regional blood banks, ambulance providers, oxygen suppliers, and biomedical service engineers.
- **Who uses it**: Front Desk Operators, Ward Nurses, Emergency Staff.
- **How to open it**: In sidebar under *Utility*, click **Contact List**.
- **Fields**: Search input, Category filter (Doctors, Blood Banks, Ambulances, Suppliers).
- **Buttons and actions**: `Add Contact`, `Search`.
- **Data saved**: Stored in [`backend/data/contacts.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/contacts.json).

---

### 44. Intercomm Display
- **Route**: [`/intercomm-display`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IntercommDisplay/IntercommDisplay.tsx)
- **Purpose**: Quick internal telephone directory for hospital intercom extensions across all wards, ICU stations, operation theatres, diagnostics, blood bank, and administrative offices.
- **Who uses it**: All hospital personnel.
- **How to open it**: In sidebar under *Utility*, click **Intercomm Display**.
- **Fields**: Search box for extension numbers or department names.
- **Buttons and actions**: Instant dialing / copy extension number.
- **Data saved**: Read-only display based on institutional PBX mapping.

---

### 45. Login
- **Route**: [`/login`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Login/Login.tsx)
- **Purpose**: Operator authentication entrance where hospital staff enter credentials to initiate their clinical session and establish client-side tokens.
- **Who uses it**: All hospital personnel upon starting shift.
- **How to open it**: Direct browser navigation to `/login`, or automatically displayed when session expires or user clicks **Exit**.
- **Fields**: Username / Operator ID, Password.
- **Buttons and actions**: `Sign In`: Validates credentials, sets `mixu_auth_token`, redirects to `/patient-registration`.
- **Next page**: Navigates to `/patient-registration`.
- **Completion condition**: Session established; main hospital layout rendered.

---

### 46. Common Layout & Global Header Controls
- **Route**: Encompasses all authenticated routes.
- **Purpose**: Provides persistent hospital header with branding, active patient context indicator, hamburger mobile drawer toggle, desktop sidebar collapse toggle, and logout button.
- **Who uses it**: Universal.
- **Controls**:
  - `Sidebar Toggle (< / >)`: Collapses sidebar from 270px to 72px icon mode.
  - `Auto-Collapse Feature`: Automatically minimizes sidebar when user focuses an input field or table row, maximizing screen real estate for data entry.
  - `Sign Out (Exit)`: Clears local session token and redirects to `/login`.
