# 07 — OUTPATIENT DEPARTMENT (OPD) COMPLETE WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Complete Operational Blueprint for Outpatient Care, Consultation, Diagnostics, Billing & Pharmacy  
**Status**: **Authoritative Operational Standard**

---

## 1. Outpatient Workflow Architecture

The Outpatient Department (OPD) is designed for patients who receive diagnosis, medical advice, minor bedside treatment, and prescription therapy without an overnight hospital stay. The entire journey takes between 20 to 60 minutes and touches 4 hospital stations:

```
[ STATION 1: RECEPTION / REGISTRATION ]
- Verify or register patient (/patient-registration)
- Issue thermal barcode sticker
- Collect standard consultation fee via Dynamic Bill Card
- Hand OPD token to patient
           |
           v
[ STATION 2: DOCTOR'S CONSULTATION CHAMBER ]
- Doctor opens /patient-past-info & /patient-history
- Reviews previous encounters, vitals & allergies
- Records chief complaints, clinical examination & diagnosis
- Creates prescription using /standard-prescription-master templates
- (If needed) Dispatches orders to Laboratory or Echo
           |
           +-----------------------+
           |                       |
           v                       v
[ STATION 3: DIAGNOSTICS ]  [ STATION 4: BILLING & PHARMACY ]
- Pathology/X-ray orders:   - Additional procedures billed (/billing)
  /investigation-ordered    - Collect payment (Cash/UPI/Card)
- Cardiac Echo ultrasound:  - Print A4 Tax Invoice (/bill-preview)
  /echo-report              - Dispense medicines & schedule follow-up
           |                       |
           +-----------------------+
           |
           v
[ PATIENT DEPARTURE / FOLLOW-UP SCHEDULED ]
```

---

## 2. Detailed Station-by-Station SOP

### Station 1: Reception & Registration
1. **Patient Arrival**:
   - Receptionist searches patient in [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) by mobile number or barcode scan.
   - If new, records demographics and generates a new UHID (`UHID-XXXX`).
   - Assigns the desired Specialty and Consulting Doctor (e.g., *Dr. Nilesh Mahale - General Medicine*).
2. **Consultation Tariff Calculation**:
   - The system checks the doctor's base consultation fee from [`backend/data/doctors.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/doctors.json) (e.g. *Rs. 500*).
   - If the patient belongs to a special tariff category (*Trust / BPL* or *Hospital Staff*), rates adjust according to [`/opd-patient-category`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDPatientCategory/OPDPatientCategory.tsx).
3. **Sticker & Initial Bill Generation**:
   - Clerk clicks **Print Sticker** to generate the thermal barcode label and attaches it to the patient's OPD case file.
   - Clerk clicks **Bill** to open the Dynamic Bill Card, verifies the Rs. 500 charge, records payment, and prints the receipt.
   - Directs the patient to the Consultant's waiting lounge.

---

### Station 2: Doctor Consultation Chamber
1. **Loading Patient Context**:
   - The doctor opens [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx) and inputs the patient's UHID.
   - Immediately inspects past clinical records: previous diagnoses, drug allergies, past surgical notes, previous Echo reports, and lab results.
2. **Clinical Examination & Progress Notes**:
   - The doctor opens [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx).
   - Documents:
     - **Vitals**: Blood Pressure (mmHg), Pulse (bpm), SpO2 (%), Temperature (°F), Weight (kg).
     - **Chief Complaints**: Duration and symptoms (e.g., *Fever with chills for 3 days*).
     - **Systemic Examination**: CVS, RS, CNS, P/A findings.
     - **Provisional / Final Diagnosis**: ICD-10 or clinical term (e.g., *Acute Bronchitis*).
3. **Prescription Authoring**:
   - Doctor selects medication regimens from [`/standard-prescription-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx) or enters individual drugs from [`/medicine-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicineMaster/MedicineMaster.tsx).
   - Specifies dosage: Morning - Afternoon - Night, route (Oral/IV), food timing (After food / Before food), and duration (days).
4. **Ordering Tests**:
   - If blood work, ECG, or X-rays are required, the doctor selects tests on [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
   - If cardiac evaluation is needed, the doctor requests a 2D Echo study on [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).

---

### Station 3: Diagnostic Testing (If Ordered)
1. **Laboratory Pathology**:
   - Patient visits the lab; phlebotomist opens [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
   - Verifies the pending test (e.g., *CBC, Lipid Profile, HbA1c*).
   - Collects specimen; updates status from `Pending` to `Sample Collected`.
   - Upon test completion, technician enters quantitative results and marks status as `Completed`.
2. **Cardiology / 2D Echocardiography**:
   - Cardiologist opens [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).
   - Conducts scan, records cardiac chamber dimensions, ejection fraction, valve Doppler gradients, and clinical summary.
   - Finalizes report and prints high-resolution institutional PDF report.

---

### Station 4: Final OPD Settlement & Discharge
1. **Additional Charges Billing**:
   - If the patient received minor OPD procedures (e.g., *Abscess I&D, Suture Removal, ECG, Nebulization*), the billing clerk opens [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx).
   - Selects the standard procedure rates from [`/opd-charges-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDChargesMaster/OPDChargesMaster.tsx).
2. **Applying Discounts (If Authorized)**:
   - If a discount is authorized by the Medical Director:
     - Clerk enters discount amount or percentage.
     - **Mandatory Policy**: Clerk must enter a descriptive reason in the **Discount Remarks** field (e.g., *Director approval - Trust patient*).
3. **Payment Collection & Receipt**:
   - Operator selects payment mode: `Cash`, `Debit/Credit Card`, `UPI`, `Net Banking`, or `TPA Insurance`.
   - Collects payment and marks bill as `Paid`.
   - Generates and prints the official A4 Tax Invoice via [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx).
4. **Follow-Up Scheduling**:
   - Patient receives physical prescription and lab reports.
   - Front desk logs follow-up visit date (e.g., *Review after 5 days*).
   - Patient departs.

