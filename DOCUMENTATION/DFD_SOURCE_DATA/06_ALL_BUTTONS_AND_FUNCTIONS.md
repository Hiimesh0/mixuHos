# DFD SOURCE DATA: ALL BUTTONS, HANDLERS AND FUNCTIONAL OPERATIONS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-06`  

---

## 1. INTERACTIVE BUTTON & FUNCTIONAL OPERATION AUDIT

This document records the exact programmatic event handlers, function calls, API payloads, backend view processing, and storage side-effects for every primary action control across the application.

---

### ACTION 01: Save New Patient
- **Page & Component:** `PatientRegistration` (`PatientRegistration.tsx`)
- **Control Label:** "Save Patient" / Submit Button
- **Event Handler:** `onClick={handleSavePatient}` / Form `onSubmit` (supports `Ctrl+S`)
- **Validation:** Checks `category.trim()`, `firstName.trim().length >= 2`, `mobile.length === 10`.
- **API Function:** `patientApi.createPatient(payload)`
- **HTTP Call:** `POST /api/patients/` (Headers: `Content-Type: application/json`)
- **Request Payload:**
  ```json
  {
    "category": "General",
    "firstName": "John",
    "lastName": "Doe",
    "age": 42,
    "gender": "Male",
    "mobile": "9876543210",
    "city": "Surat",
    "address": "Ring Road",
    "registrationDate": "2026-11-16"
  }
  ```
- **Backend Function:** `PatientListCreateView.post()` in `backend/patients/views.py`
- **Backend Processing:** Validates payload, assigns `UHID-XXXX` and `PAT-XXXXXX`, commits record to `backend/data/patients.json`.
- **Response Received:** `HTTP 201 Created` with created `patient` object.
- **Frontend State Changes:** `setPatient(savedPatient)`, sets `lastSavedUhid`, shows green alert.
- **UI Result:** Auto-dismiss green alert: `"Patient John Doe saved successfully. UHID: UHID-1059"`.
- **Next Available Action:** User can click "Print Sticker", "View History", or "Admit Patient".
- **Error Handling:** If network fails, catches error and commits directly to `mixu_patients_storage` in `localStorage`.

---

### ACTION 02: Log Inpatient Visiting Round / Procedure
- **Page & Component:** `DrVisitProcedure` (`DrVisitProcedure.tsx`)
- **Control Label:** "Save Entry" (or "Update Record" when editing)
- **Event Handler:** `onClick={handleSaveEntry}`
- **Validation:** Validates `selectedAdmission !== null`, `description.trim() !== ''`, `rate >= 0`, `qty >= 1`.
- **API Function:** `drVisitProcedureApi.createDrVisitProcedure(payload)` / `updateDrVisitProcedure(id, payload)`
- **HTTP Call:** `POST /api/dr-visits-procedures/` or `PUT /api/dr-visits-procedures/<id>/`
- **Request Payload:**
  ```json
  {
    "admission_id": "ADM-000001",
    "ipd_no": "IPD-2026-0001",
    "uhid": "UHID-1001",
    "patient_name": "Ramesh Patel",
    "entry_date": "2026-11-16",
    "entry_type": "Doctor Visit",
    "doctor_name": "Dr. Nilesh Mahale",
    "head_description": "Daily Consultant Round & Patient Review",
    "rate": 750,
    "quantity": 1,
    "amount": 750,
    "bed_number": "101",
    "ward_name": "General Ward",
    "remark": "Patient stable"
  }
  ```
- **Backend Processing:** `DrVisitProcedureListCreateView.post()` / `DrVisitProcedureDetailView.put()` commits atomic write to `dr_visits_procedures.json`.
- **Response Received:** `HTTP 201 Created` or `HTTP 200 OK`.
- **Frontend State Changes:** Appends item to `entries`, updates `totalCharges` in header context, resets form inputs.
- **UI Result:** Toast notification: `"Saved Doctor Visit: 'Daily Consultant Round' - Rs. 750.00"`.
- **Error Handling:** Displays amber warning banner on validation failure; catches network drop with local cache persistence.

---

### ACTION 03: Inpatient Admission & Bed Allocation
- **Page & Component:** `IndoorOption` (`IndoorOption.tsx`)
- **Control Label:** "Admit Patient"
- **Event Handler:** `onClick={handleAdmitPatient}`
- **Validation:** Validates that selected patient exists and selected bed status is `Vacant`.
- **API Function:** `admissionApi.admitPatient(payload)` followed by `bedApi.allocateBed(bedNumber, admId, uhid)`
- **HTTP Calls:**
  1. `POST /api/admissions/` -> Creates admission record in `admissions.json`.
  2. `POST /api/beds/<bedNumber>/allocate/` -> Sets bed status to `Occupied` in `beds.json`.
- **Frontend State Changes:** `admissions` array updated; `beds` array updated to reflect occupancy.
- **UI Result:** Inpatient bed card turns blue (`Occupied`); admission summary displays bed number.

---

### ACTION 04: Inpatient Discharge & Bed Release
- **Page & Component:** `DischargeCard` (`DischargeCard.tsx`)
- **Control Label:** "Process Discharge" / "Issue Discharge Card"
- **Event Handler:** `onClick={handleSaveDischarge}`
- **Validation:** Verifies final diagnosis is entered and admission ID is valid.
- **API Function:** `dischargeApi.processDischarge(payload)` followed by `bedApi.releaseBed(bedNumber)`
- **HTTP Calls:**
  1. `POST /api/discharges/` -> Creates record in `discharges.json`.
  2. `POST /api/beds/<bedNumber>/release/` -> Updates bed status to `Vacant` in `beds.json`.
- **Backend Processing:** Updates `admissions.json` setting `status: "Discharged"` and `discharge_date: today`.
- **UI Result:** Displays discharge summary document; bed returns to vacant green status on ward board.

---

### ACTION 05: Inpatient Final Bill Generation & Settlement
- **Page & Component:** `InpatientBill` (`InpatientBill.tsx`)
- **Control Label:** "Generate & Settle Bill"
- **Event Handler:** `onClick={handleGenerateBill}`
- **Calculations Performed:**
  - `bedCharges = bedDays * dailyRate`
  - `visitingCharges = sum(dr_visits_procedures.filter(type == 'Doctor Visit').amount)`
  - `procedureCharges = sum(dr_visits_procedures.filter(type == 'Procedure').amount)`
  - `otCharges = sum(ot_entries.amount)`
  - `grossTotal = bedCharges + visitingCharges + procedureCharges + otCharges`
  - `netPayable = grossTotal - totalDeposits - discount`
- **API Function:** `patientApi.createBill(invoicePayload)`
- **HTTP Call:** `POST /api/bills/`
- **JSON File Affected:** `bills.json`
- **UI Result:** Displays settlement stamp `"PAID"`; unlocks Bill Preview and print options.

---

### ACTION 06: Record Advance Inpatient Deposit
- **Page & Component:** `DepositEntry` (`DepositEntry.tsx`)
- **Control Label:** "Save Deposit"
- **Event Handler:** `onClick={handleSaveDeposit}`
- **Validation:** Verifies `amount > 0`, patient selected, payment mode chosen.
- **API Function:** `depositApi.createDeposit(payload)`
- **HTTP Call:** `POST /api/deposits/`
- **JSON File Affected:** `deposits.json`
- **UI Result:** Generates receipt number `RCP-XXXXXX`; prompts "Print Receipt" navigation.

---

### ACTION 07: 2D Echocardiography Study Finalization
- **Page & Component:** `EchoReport` (`EchoReport.tsx`)
- **Control Label:** "Finalize Study"
- **Event Handler:** `onClick={handleFinalizeReport}`
- **Validation:** Verifies EF % is calculated and patient selected.
- **API Function:** `echoReportApi.finalizeReport(reportId)`
- **HTTP Call:** `POST /api/echo-reports/<id>/finalize/`
- **JSON File Affected:** `echo_reports.json`
- **UI Result:** Sets `status: "Finalized"`; locks measurement form; enables vector PDF download.

---

### ACTION 08: Barcode & QR Webcam Scanner
- **Page & Component:** `BarcodeCameraModal` (`BarcodeCameraModal.tsx`)
- **Control Label:** "Scan Card / Barcode"
- **Event Handler:** `onScanSuccess(decodedText)`
- **Underlying Engine:** `@zxing/library` `BrowserMultiFormatReader`
- **Hardware Integration:** Reads webcam feed via `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })`.
- **UI Result:** Extracts UHID from barcode; auto-fills patient registration form or filters list.

---

### ACTION 09: 24-Label Sticker Sheet Generator
- **Page & Component:** `PatientRegistration` (`patientStickerGenerator.ts`)
- **Control Label:** "Print Sticker"
- **Event Handler:** `onClick={handlePrintSticker}`
- **Libraries Used:** `jspdf`, `jsbarcode`
- **Output:** Generates 3x8 Avery label sheet (24 labels per A4 page) with Code 128 barcode, UHID, patient name, age, and sex.

