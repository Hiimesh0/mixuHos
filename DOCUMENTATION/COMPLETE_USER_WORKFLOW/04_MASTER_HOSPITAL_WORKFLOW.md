# 04 — MASTER HOSPITAL WORKFLOW: END-TO-END PATIENT LIFECYCLE

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: End-to-End Operational Lifecycle, Branching Decisions, Cross-Departmental Transitions & Unified Patient Context  
**Status**: **Authoritative Lifecycle Architecture**

---

## 1. Master Patient Journey Overview

Every patient entering Mixu Hospital follows a structured operational trajectory. The system enforces unique patient identity tracking via the **Universal Hospital Identification (UHID)** number, which persists across all outpatient encounters, repeated admissions, lab investigations, surgical procedures, and financial transactions.

```
                              +---------------------------+
                              |   PATIENT ARRIVAL AT      |
                              |   HOSPITAL FRONT DESK     |
                              +-------------+-------------+
                                            |
                                            v
                              +---------------------------+
                              |   PATIENT IDENTIFICATION  |
                              |   & REGISTRATION CHECK    |
                              +-------------+-------------+
                                            |
                      +---------------------+---------------------+
                      |                                           |
                      v                                           v
            [ NEW PATIENT ]                             [ EXISTING PATIENT ]
            Create UHID on                              Search by Phone/Name/Barcode
            /patient-registration                       Load details into EMR
                      |                                           |
                      +---------------------+---------------------+
                                            |
                                            v
                              +---------------------------+
                              |   CLINICAL TRIAGE FORK    |
                              |   OPD vs IPD ADMISSION    |
                              +-------------+-------------+
                                            |
                      +---------------------+---------------------+
                      |                                           |
                      v                                           v
          ========================                    ========================
          BRANCH A: OPD WORKFLOW                      BRANCH B: IPD WORKFLOW
          ========================                    ========================
          1. Doctor Consultation                      1. Admission Registration
             (/patient-history)                          (/indoor-register)
          2. Diagnostic Orders                        2. Bed Allocation
             (/investigation-ordered)                    (/room-status & /bed-master)
          3. 2D Echo Examination                      3. Advance Deposit Collection
             (/echo-report)                              (/deposit-entry)
          4. OPD Billing & Receipt                    4. Inpatient Hub Navigation
             (/billing & /bill-preview)                  (/indoor-option 20 cards)
          5. Prescription Handout                     5. Inpatient Care & Surgery
             (/standard-prescription-master)             (/dr-visit-procedure, /ot-entry)
          6. Patient Departure                        6. Discharge & Card Prep
                                                         (/discharge-card)
                                                      7. Final Bill & Settlement
                                                         (/inpatient-bill, /inpatient-receipt)
                                                      8. Bed Release & Departure
```

---

## 2. Stage-by-Stage Operational Sequence

### Stage 1: Front Office Intake & Identification
- **Location**: Hospital Reception / Registration Counter.
- **System Portal**: [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx).
- **Process**:
  1. Receptionist prompts the patient for identity verification (Mobile Number or Name).
  2. If the patient has an existing UHID or hospital barcode card, the clerk scans it using the device camera (`Scan`) or enters the UHID into the search bar.
  3. If existing, patient demographics are loaded into the form; past medical records are immediately available via the **View Patient Past History** button ([`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx)).
  4. If new, the operator completes the registration form. The system allocates the next sequential UHID (`UHID-XXXX`) upon clicking **Register / Save Patient**.
  5. The clerk prints a thermal barcode sticker (**Print Sticker**) for the patient's physical file or wristband.

---

### Stage 2: The Clinical Triage Decision
Upon registration, the patient is assigned to an Attending Consultant Doctor. The clinical encounter determines whether care is delivered on an outpatient basis or requires hospitalization:

```
[ Clinical Evaluation ]
         |
         +---> Outpatient Care (Minor illness, routine follow-up, diagnostic check) --> PROCEED TO OPD BRANCH
         |
         +---> Inpatient Admission (Surgery, acute trauma, ICU monitoring, IV therapy) --> PROCEED TO IPD BRANCH
```

---

### Stage 3: Outpatient (OPD) Execution Track
1. **Clinical Encounter**:
   - The doctor reviews patient history on [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx).
   - Clinical notes, vitals, examination findings, and diagnosis are recorded on [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx).
2. **Prescription & Investigations**:
   - Doctor writes prescription utilizing standard templates from [`/standard-prescription-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx).
   - Pathology and radiology orders are dispatched to [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
   - Cardiac patients undergo 2D Echo examination documented on [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).
3. **OPD Billing & Settlement**:
   - Patient visits the billing counter or front desk.
   - Billing officer opens [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx) (or clicks **Bill** on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx)).
   - Consultation fee, dressing charges, and diagnostic fees are itemized.
   - Authorized discounts are applied with mandatory discount remarks.
   - Payment is collected (Cash/UPI/Card); printable invoice is generated on [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx).
4. **Conclusion**: Patient collects medicines and departs.

---

### Stage 4: Inpatient (IPD) Hospitalization Track

#### 4.1 Admission & Bed Assignment
1. Patient presents the Admission Slip at the IPD Counter.
2. Admission clerk opens [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx) to verify available beds across General Ward, Semi-Special, Deluxe, and ICU.
3. Clerk navigates to [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx), selects the patient UHID, assigns the Admitting Consultant, specifies the Room Type and Bed Number.
4. Saving the record generates a unique **Admission ID** (`ADM-XXXXXX`) and **IPD No** (`IPD2627/XXXX`). The backend automatically updates the selected bed status to `Occupied` in [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json).
5. Clerk navigates to [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx) to collect the mandatory initial admission deposit (`DEP-XXXXXX`).

#### 4.2 Managing Active Inpatient Care ([`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx))
The **Indoor Option Hub** serves as the central cockpit for all inpatient activities. The clerk or nurse selects the admitted patient once at the top of the hub, and can immediately access any of the 20 specialized inpatient action cards with full context pre-populated:

1. **Daily Consultant Rounds & Procedures**:
   - Accessible via Card 10 &rarr; [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx).
   - Ward nurse records daily visits by treating specialists, routine/emergency round fees, and bedside procedures (e.g. *Catheterization, IV line, Dressing*).
2. **Surgical Interventions**:
   - Accessible via Card 11 &rarr; [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx).
   - OT coordinator logs surgery date, duration, surgeon, anesthesiologist, implants, and operative notes. Surgical tariffs are recorded via Card 9 &rarr; [`/operation-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationCharges/OperationCharges.tsx).
3. **Diagnostics & Laboratory**:
   - Lab orders logged via Card 12 &rarr; [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
   - Cardiac Echo studies logged via Card 18 &rarr; [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).
4. **Intermediate Financials & Deposits**:
   - Interim payments recorded on Card 8 &rarr; [`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx).
   - Cumulative inpatient financial progress monitored on [`/indoor-summary`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx).

---

### Stage 5: Discharge, Final Billing & Bed Release
When the treating physician determines the patient is clinically stable for discharge:

```
[ Physician Authorizes Discharge ]
                 |
                 v
   1. CLINICAL DISCHARGE SUMMARY
      Page: /discharge-card (Indoor Option Card 16)
      - Attending doctor logs Diagnosis, Hospital Course, Operative Findings.
      - Selects discharge medicines and advice from /advice-master.
      - Sets follow-up date and discharge condition.
      - Saves discharge card (saved in discharges.json).
                 |
                 v
   2. FINAL CONSOLIDATED INPATIENT BILL
      Page: /inpatient-bill (Indoor Option Card 6)
      - System aggregates:
        * Bed Charge (Days Admitted x Room Tariff)
        * Doctor Visits & Rounds (from dr_visits_procedures.json)
        * Bedside Procedures (from dr_visits_procedures.json)
        * OT & Surgery Tariffs (from ot_entries.json & operation_charges.json)
        * Diagnostic & Lab Charges (from investigations.json)
      - System deducts total advance deposits (from deposits.json).
      - Billing officer applies approved discount with mandatory remarks.
      - Generates final invoice: BILL-XXXXXX.
                 |
                 v
   3. SETTLEMENT & RECEIPT ISSUANCE
      Page: /inpatient-receipt (Indoor Option Card 7)
      - Cashier collects remaining balance (or executes TPA Insurance clearance).
      - Issues Official Financial Receipt (REC-XXXXXX).
      - Issues "Billing Clearance Gate Pass".
                 |
                 v
   4. STATUTORY CERTIFICATION & BED DE-ALLOCATION
      - MRD issues Medical Certificate (/medical-certificate) or MLC if trauma.
      - Admission record status transitions from 'Admitted' to 'Discharged'.
      - Assigned bed in beds.json is reset from 'Occupied' to 'Available'.
      - Patient departs hospital with Discharge Card and Medicine Regimen.
```

---

## 3. Data Integrity & Key Entity Linkages

Throughout this entire workflow, all 28 JSON tables maintain relational integrity via synchronized foreign keys:

| Primary Entity | Key Identifier | Referenced By | Secondary Entity |
| :--- | :--- | :--- | :--- |
| **Patient** | `uhid` (`UHID-XXXX`) | `uhid` | `admissions.json`, `bills.json`, `dr_visits_procedures.json`, `echo_reports.json`, `investigations.json`, `certificates.json` |
| **Admission** | `id` (`ADM-XXXXXX`) | `admission_id` | `dr_visits_procedures.json`, `ot_entries.json`, `deposits.json`, `discharges.json`, `bills.json` |
| **Inpatient Bed** | `bed_id` (`GEN-01`, etc.) | `bed_no` | `admissions.json`, `beds.json` (`status: Occupied / Available`) |
| **Doctor** | `id` (`DR-101`, etc.) | `doctor_id` | `patients.json`, `admissions.json`, `dr_visits_procedures.json`, `ot_entries.json`, `echo_reports.json` |
| **Inpatient Bill** | `bill_no` (`BILL-XXXXXX`) | `bill_id` | `inpatient_receipts.json`, `part_payments.json` |

