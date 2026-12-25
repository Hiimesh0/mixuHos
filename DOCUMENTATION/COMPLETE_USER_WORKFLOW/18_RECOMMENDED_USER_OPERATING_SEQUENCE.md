# 18 — RECOMMENDED USER OPERATING SEQUENCE (HOSPITAL SOP)

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: 24-Hour Clinical & Administrative Standard Operating Procedure (SOP) for Daily Hospital Operations  
**Status**: **Authoritative Hospital Operational Standard**

---

## 1. Operating Rhythm Overview

A hospital operates 24 hours a day across distinct morning, afternoon, evening, and night clinical shifts. To ensure uninterrupted patient flow, zero unbilled hospital services, accurate bed tracking, and zero lost laboratory tests, hospital personnel must execute tasks in the synchronized sequence outlined below:

```
+---------------------------------------------------------------------------------------------------+
|                            24-HOUR HOSPITAL OPERATING TIMELINE                                    |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  PHASE 1: MORNING SYSTEM & CENSUS INITIALIZATION (07:00 - 08:30)                                  |
|  - Verify backend connectivity (http://127.0.0.1:8000/api)                                        |
|  - Review live bed occupancy map on /room-status (Vacant vs Occupied)                             |
|  - Check today's diagnostic census on /today-report-dashboard                                     |
|                                                                                                   |
|  PHASE 2: OPD PEAK CLINICAL INTAKE (08:30 - 13:30)                                                |
|  - Front Desk: Fast-track registration & thermal wristband printing (/patient-registration)         |
|  - Doctor Chamber: Review timeline (/patient-past-info) & record vitals (/patient-history)        |
|  - Diagnostics: Dispatch lab orders (/investigation-ordered) & conduct Echo (/echo-report)        |
|  - Cashier: Collect consultation fees & print A4 tax invoices (/bill-preview)                     |
|                                                                                                   |
|  PHASE 3: INPATIENT CARE & SURGICAL PROCEDURES (10:00 - 16:00)                                    |
|  - Admission Desk: Register new admissions (/indoor-register) & collect deposits (/deposit-entry)  |
|  - Inpatient Hub: Manage care via /indoor-option (20 Cards)                                       |
|  - Ward Nurses: Log morning consultant rounds & procedures (/dr-visit-procedure)                  |
|  - OT Staff: Document surgical operations & implants (/ot-entry)                                  |
|                                                                                                   |
|  PHASE 4: DISCHARGE & FINANCIAL SETTLEMENT CYCLE (15:00 - 19:30)                                  |
|  - Doctors: Author clinical discharge cards & discharge advice (/discharge-card)                  |
|  - Billing: Aggregate all line items & deduct deposits (/inpatient-bill)                          |
|  - Cashier: Collect final balance & issue official receipt (/inpatient-receipt)                   |
|  - Ward: Bed de-allocated in beds.json; patient departs with gate pass                            |
|                                                                                                   |
|  PHASE 5: NIGHT RECONCILIATION & EMERGENCY SHIFT (19:30 - 07:00)                                  |
|  - Accounts: Reconcile daily cash, card, and UPI collections against bills.json                   |
|  - Night RMO: Log emergency night reviews & trauma admissions                                     |
|  - IT / Server: Verify automated JSON database file backups                                       |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Shift-by-Shift Standard Operating Procedures

### Phase 1: Morning Shift Initialization (07:00 - 08:30)
1. **Duty In-Charge / Shift Supervisor**:
   - Log in to the application at [`http://localhost:4173/mixuHos/login`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Login/Login.tsx).
   - Verify that all background services are responding cleanly (`Django WSGI 200 OK`).
2. **Bed Occupancy Audit**:
   - Open [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx).
   - Cross-reference physical bed occupancy against the 24-bed live board:
     - Verify occupied beds (e.g., `GEN-01`, `GEN-05`, `SEMI-101`, `DLX-201`, `ICU-01`, `ICU-02`, `ICCU-01`, `ICCU-02`).
     - Note vacant beds available for emergency intake.
3. **Census Review**:
   - Open [`/today-report-dashboard`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx) to note pending lab tests from the overnight shift.

---

### Phase 2: Outpatient Peak Hours (08:30 - 13:30)
1. **Front Desk Receptionist**:
   - Greet arriving patients.
   - For existing patients: Query mobile number or scan physical barcode using the **Scan** camera tool on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
   - For new patients: Complete First Name, Last Name, Age, Sex, Mobile, and Consulting Doctor.
   - Click **Register / Save Patient**.
   - Click **Print Sticker** and affix barcode label to OPD case paper.
   - Click **Bill** to charge standard consultation fee and issue receipt.
2. **Consulting Physician**:
   - Review patient medical background on [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx).
   - Document chief complaints, systemic evaluation, and diagnosis on [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx).
   - Dispatch lab tests on [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
   - If cardiac scan indicated, perform 2D Echo scan and finalize signed PDF report on [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).
3. **Billing Cashier**:
   - Itemize any additional minor OPD procedures on [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx).
   - If discount authorized, input mandatory discount remarks.
   - Print official tax invoice on [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx).

---

### Phase 3: Inpatient Operations & Surgeries (10:00 - 16:00)
1. **Admission Desk**:
   - For patients admitted from OPD/Emergency: Open [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx).
   - Assign ward, vacant bed, and admitting consultant. Save admission (`ADM-XXXXXX`).
   - Immediately navigate to [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx) and collect the advance admission deposit.
2. **Ward Nursing Staff**:
   - Open [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx) and select the active inpatient.
   - During doctor rounds: Open Card 10 &rarr; [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx).
   - Use the quick button **`+ + Dr. Visit`** to log the consultant's morning round (Rs. 750).
   - Log any bedside nursing care (e.g. *Wound Dressing*, *Catheterization*) using **`+ + Procedure`**.
3. **Operation Theatre Team**:
   - Open Card 11 &rarr; [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx).
   - Record surgical start/end times, Primary Surgeon, Assistant, Anesthesiologist, and implant serial numbers.
   - Operative charges automatically feed into the inpatient billing ledger.

---

### Phase 4: Inpatient Discharge & Settlement Cycle (15:00 - 19:30)
1. **Attending Doctor / RMO**:
   - Perform discharge examination.
   - Open [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx) &rarr; Card 16: [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx).
   - Select condition (`Cured`, `Improved`, `Stable`, `DAMA`).
   - Document hospital course, prescribe take-home medicines, select advice from `/advice-master`, and set follow-up review date.
   - Click **Save Discharge Card** and **Print Discharge Card (A4 PDF)**.
2. **Inpatient Billing Officer**:
   - Open Card 6 &rarr; [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx).
   - Click **Recalculate Charges** to verify:
     - Days Admitted × Daily Bed Tariff.
     - Doctor Rounds & Procedures tally from `dr_visits_procedures.json`.
     - OT and Anesthesia charges from `ot_entries.json`.
     - Advance deposits deducted from `deposits.json`.
   - Apply authorized discount with mandatory remarks; finalize bill (`BILL-XXXXXX`).
3. **Hospital Cashier**:
   - Open Card 7 &rarr; [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx).
   - Collect net payable balance. Click **Paid in Full**.
   - Print stamped official receipt (`REC-XXXXXX`) and issue Billing Clearance Gate Pass.
4. **Bed Release**:
   - The system transitions the admission to `Discharged` in [`admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json).
   - In [`beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json), the bed resets to `Available` (green on `/room-status`).
   - Housekeeping is alerted to sanitize the room; patient departs.

---

### Phase 5: Night Shift & Financial Reconciliation (19:30 - 07:00)
1. **Chief Cashier**:
   - Reconcile physical cash drawer and card/UPI terminal batch slips against today's transactions in [`bills.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/bills.json) and [`inpatient_receipts.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/inpatient_receipts.json).
2. **Night RMO / Casualty Officer**:
   - Handle nocturnal emergency admissions via [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx).
   - Log emergency night reviews on [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx) with Entry Type `Doctor Visit / Round` and Rate `Rs. 800`.
   - Issue MLC Certificates on [`/mlc-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MlcCertificate/MlcCertificate.tsx) for police/accident trauma cases.
3. **IT Systems Supervisor**:
   - Verify that automated snapshots of all 28 JSON files in [`backend/data/`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/) are backed up to secondary storage.

