# DFD SOURCE DATA: COMPLETE BUSINESS WORKFLOWS SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-12`  

---

## 1. END-TO-END BUSINESS WORKFLOW SPECIFICATIONS

### Workflow A: New Patient Intake & Registration
1. **Trigger:** Patient presents at front desk.
2. **Action:** Receptionist loads `/patient-registration`.
3. **Form Fill:** Enters Category, First Name, Last Name, Age, Gender, Mobile, Address.
4. **Validation:** Checks mandatory fields (`firstName`, `mobile`).
5. **Submission:** Click "Save Patient" (`Ctrl+S`).
6. **Processing:** `patientApi.createPatient()` sends `POST /api/patients/`. Backend generates sequential `UHID-XXXX`.
7. **Persistence:** Appended to `patients.json` and mirrored to `mixu_patients_storage`.
8. **Outputs:** Green banner with generated UHID; thermal case paper printed; 24-sticker barcode sheet generated via `jspdf`.
9. **Next Decision:** Navigate to `/patient-history` (OPD) or `/indoor-option` (IPD Admission).

---

### Workflow B: Returning Patient Flow
1. **Trigger:** Established patient arrives for consultation.
2. **Action:** Staff opens `/patient-registration-list`.
3. **Search:** Types partial name, mobile, or UHID into the live search bar.
4. **Selection:** Table filters 58 existing records in real time.
5. **Path 1 (History):** Clicks "History" -> opens `/patient-history?uhid=UHID-XXXX` with past consultation timeline.
6. **Path 2 (Edit):** Clicks "Edit" -> opens `/patient-registration?id=PAT-XXXX` with demographic form populated for address/phone update.
7. **Path 3 (Bill):** Clicks "Bill" -> opens `/billing?patientId=PAT-XXXX` for direct invoice generation.

---

### Workflow C: Outpatient (OPD) Consultation & Prescription
1. **Trigger:** Patient enters doctor's chamber.
2. **Action:** Doctor opens `/patient-history?uhid=UHID-XXXX`.
3. **Examination:** Doctor enters Chief Complaints, Vitals (BP, Pulse, Temp, SpO2), Diagnosis.
4. **Prescription:** Doctor searches drug in `MedicineMaster` autocomplete, sets dosage (e.g. `1-0-1`), frequency, duration (e.g. `5 Days`).
5. **Clinical Advice:** Selects standardized dietary/rest advice from `AdviceMaster`.
6. **Submission:** Clicks "Save Consultation".
7. **Persistence:** Saved to `patient_visits.json` via `POST /api/patients/<uhid>/visits/`.
8. **Document Output:** Clicks "Print Prescription" -> renders A4 formal prescription with institutional letterhead and doctor signature line.

---

### Workflow D: Inpatient (IPD) Admission & Bed Allocation
1. **Trigger:** Patient requires inpatient admission.
2. **Action:** Ward clerk loads `/indoor-option`.
3. **Selection:** Chooses patient from UHID dropdown or incoming URL parameter `?uhid=`.
4. **Bed Assignment:** Selects Room Type (General, Semi-Private, Deluxe, ICU); dropdown filters vacant beds. Selects available bed number.
5. **Clinical & Finance:** Selects Admitting Doctor, Provisional Diagnosis, Initial Advance Deposit.
6. **Submission:** Clicks "Admit Patient".
7. **Processing:**
   - `admissionApi.admitPatient()` creates admission record in `admissions.json` with status `Admitted`.
   - `bedApi.allocateBed()` updates bed status to `Occupied` in `beds.json`.
8. **UI State:** Inpatient card created; bed displayed as occupied on ward summary board.

---

### Workflow E: Inpatient Visiting Rounds & Procedures (CRUD)
1. **Trigger:** Consultant conducts daily ward visit or performs bedside procedure.
2. **Action:** Staff loads `/dr-visit-procedure?admId=ADM-XXXX`.
3. **Context Selection:** Admitted patient is auto-selected from URL params or dropdown.
4. **Quick Presets:** User can click `+ + Dr. Visit` (sets Rs. 750) or `+ + Procedure` (sets Rs. 1,200).
5. **Form Adjustment:** User edits Doctor Name, Description, Rate, Quantity, Clinical Remarks.
6. **Submission:** Clicks "Save Entry".
7. **Persistence:** `drVisitProcedureApi.createDrVisitProcedure()` saves record to `dr_visits_procedures.json`.
8. **Ledger Update:** Patient's total visiting charges recalculated in header context and appended to table.
9. **Row Edit / Delete:** User can click "Edit" to modify an existing entry or "Delete" with confirmation modal to remove it.

---

### Workflow F: Inpatient Financial Settlement & Discharge
1. **Trigger:** Attending consultant authorizes discharge.
2. **Step 1 (Clinical):** Doctor opens `/discharge-card?admId=ADM-XXXX`, enters Final Diagnosis, Condition on Discharge, Treatment Summary, and Discharge Medications. Clicks "Save Discharge".
3. **Step 2 (Financial):** Cashier opens `/inpatient-bill?admId=ADM-XXXX`.
   - Engine calculates total bed charges: `(Discharge Date - Admission Date) * Daily Rate`.
   - Engine sums all visiting rounds and procedures from `dr_visits_procedures.json`.
   - Engine sums surgical charges from `ot_entries.json`.
   - Engine deducts all deposits collected in `deposits.json`.
   - Displays Net Amount Due.
4. **Step 3 (Settlement):** Cashier collects remaining balance, records payment mode, clicks "Generate & Settle Bill".
5. **Step 4 (Bed Release):** Clerk clicks "Release Bed" in bed management. `bedApi.releaseBed()` sets bed status to `Vacant` in `beds.json`.
6. **Documents Issued:** Itemized Inpatient Bill, Discharge Summary Card, Hospital Gate Pass.

