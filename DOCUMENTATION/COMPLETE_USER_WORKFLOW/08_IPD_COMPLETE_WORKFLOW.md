# 08 — INPATIENT DEPARTMENT (IPD) COMPLETE WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Inpatient Hospitalization Lifecycle, Bed Tracking, The 20 Indoor Option Cards, Clinical Care, Discharge & Bed De-allocation  
**Status**: **Authoritative Operational Standard**

---

## 1. Inpatient Lifecycle Topology

The Inpatient Department (IPD) manages multi-day clinical care, surgical operations, ICU monitoring, and high-dependency nursing. The workflow involves synchronized tracking of 5 core identifiers: Patient UHID, Admission ID, Bed Number, Doctor ID, and Inpatient Bill Number.

```
                         [ INPATIENT ADMISSION ORDER ]
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 1: ADMISSION & OCCUPANCY INITIATION                                      |
| 1. Check live bed vacancies on /room-status                                   |
| 2. Create Inpatient Admission on /indoor-register (generates ADM-XXXXXX)       |
| 3. Bed status automatically mutates to 'Occupied' in backend/data/beds.json    |
| 4. Collect advance deposit on /deposit-entry (generates DEP-XXXXXX)            |
+-------------------------------------+-----------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 2: INPATIENT COMMAND COCKPIT (/indoor-option)                           |
| Central hub linking 20 clinical, surgical, diagnostic & billing cards        |
| - Ward 1: Registration & Bedding (/indoor-register, /patient-past-info, etc.) |
| - Ward 2: Financials & Deposits (/deposit-entry, /inpatient-bill, receipts)    |
| - Ward 3: Clinical & Surgery (/dr-visit-procedure, /ot-entry, investigations) |
| - Ward 4: Discharge & Certs (/discharge-card, /echo-report, certificates)     |
+-------------------------------------+-----------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 3: ACTIVE CLINICAL HOSPITALIZATION                                       |
| 1. Daily consultant rounds & nursing procedures logged in /dr-visit-procedure |
| 2. Surgical procedures scheduled & operative notes logged in /ot-entry         |
| 3. Laboratory tests & 2D Echo exams tracked via /investigation-ordered         |
| 4. Interim deposits & part-payments recorded on /part-payment                  |
| 5. Running clinical summary chart monitored on /indoor-summary                |
+-------------------------------------+-----------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 4: DISCHARGE, FINAL BILLING & BED DE-ALLOCATION                         |
| 1. Attending doctor authors clinical summary on /discharge-card               |
| 2. Billing generates final consolidated invoice on /inpatient-bill            |
| 3. Cashier collects balance & prints receipt on /inpatient-receipt            |
| 4. Admission status updates to 'Discharged' in admissions.json                |
| 5. Inpatient bed resets to 'Available' in beds.json                            |
| 6. Patient departs hospital with Discharge Card & Follow-up Instructions      |
+-------------------------------------------------------------------------------+
```

---

## 2. Phase-by-Phase Inpatient SOP

### Phase 1: Admission & Bed Allocation
1. **Bed Availability Verification**:
   - Operator opens [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx).
   - Inspects the live ward board (24 total beds):
     - `General Ward`: `GEN-01` to `GEN-12` (Rate: Rs. 1,000/day)
     - `Semi-Special`: `SEMI-101` to `SEMI-106` (Rate: Rs. 2,000/day)
     - `Deluxe Room`: `DLX-201` to `DLX-204` (Rate: Rs. 3,500/day)
     - `ICU / ICCU`: `ICU-01`, `ICU-02`, `ICCU-01`, `ICCU-02` (Rate: Rs. 5,000/day)
   - Confirms the target bed is marked with a green `Available / Vacant` badge.
2. **Admission Registration**:
   - Operator opens [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx).
   - Selects the patient UHID from the dropdown. The system auto-populates Patient Name, Age, Gender, and Mobile.
   - Enters Admission Date and Time.
   - Selects Room Type and Bed Number.
   - Assigns Admitting Consultant Doctor from [`backend/data/doctors.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/doctors.json).
   - Enters Provisional Admitting Diagnosis (e.g. *Acute Appendicitis*).
   - Clicks **Save Inpatient Admission**.
3. **Automated Backend Bed Status Synchronization**:
   - The backend creates an admission entry (`ADM-XXXXXX`) in [`backend/data/admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json).
   - Simultaneously, the backend updates [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json):
     - `status`: Updated from `Vacant` to `Occupied`.
     - `is_occupied`: Set to `true`.
     - `current_admission_id`: Set to `ADM-XXXXXX`.
     - `patient_name`: Set to the admitted patient's name.
4. **Advance Deposit Collection**:
   - Operator navigates to [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx).
   - System auto-detects active admission `ADM-XXXXXX`.
   - Records standard admission deposit (e.g., *Rs. 10,000* for General, *Rs. 25,000* for ICU/Surgery).
   - Generates deposit voucher (`DEP-XXXXXX`) and issues physical receipt to patient attendants.

---

## 3. The 20 Indoor Option Command Cards ([`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx))

Once a patient is admitted, the primary workstation for managing their care is [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx). The top header features an inpatient selector dropdown pre-filtered to currently admitted patients (`status: Admitted`). Clicking any card opens that specific module with `?admId=...&uhid=...&ipd=...` pre-passed in the query string:

### Quadrant 1: Inpatient Registration & Bedding
| Card # | Card Title | Icon | Target Route | Operational Action |
|:---:|:---|:---:|:---|:---|
| **1** | **Indoor Register** | Hospital | [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx) | Review admission contract, change room category, or update admitting diagnosis. |
| **2** | **Patient Past Info** | History | [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx) | Inspect patient's past admissions, historical bills, and clinical timeline. |
| **3** | **Room Status** | DoorOpen | [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx) | View bed occupancy visual map across all 24 hospital beds. |
| **4** | **Room Charges** | BedDouble | [`/room-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomCharges/RoomCharges.tsx) | Review daily room rent tariffs and cumulative bed charges accrued. |

### Quadrant 2: Billing & Deposits
| Card # | Card Title | Icon | Target Route | Operational Action |
|:---:|:---|:---:|:---|:---|
| **5** | **Deposit Entry** | Wallet | [`/deposit-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepositEntry/DepositEntry.tsx) | Record additional interim cash/UPI advance deposits during hospitalization. |
| **6** | **Inpatient Bill** | FileText | [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx) | Generate interim or final consolidated inpatient tax invoice (`BILL-XXXXXX`). |
| **7** | **Inpatient Receipt** | Receipt | [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx) | Issue official payment receipt against an generated inpatient bill. |
| **8** | **Part Payment** | CreditCard | [`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx) | Log installment payments made by patient against large surgical invoices. |
| **9** | **Operation Charges** | BadgeDollarSign | [`/operation-charges`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationCharges/OperationCharges.tsx) | Audit surgeon fees, assistant fees, and anesthesia pricing. |

### Quadrant 3: Clinical & Surgical Care
| Card # | Card Title | Icon | Target Route | Operational Action |
|:---:|:---|:---:|:---|:---|
| **10** | **Dr. Visit & Procedure** | Stethoscope | [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx) | Log daily doctor rounds, consultant visits, and bedside nursing procedures. |
| **11** | **OT Entry** | HeartPulse | [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx) | Document surgery details, surgical team, anesthesia, and implant usage. |
| **12** | **Investigation Ordered** | Microscope | [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx) | Track ordered pathology blood tests, urine analysis, and X-ray exams. |
| **13** | **Patient History** | History | [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx) | Record daily physician progress notes, vitals, and inpatient treatment orders. |
| **14** | **Today Report Dashboard** | LayoutDashboard | [`/today-report-dashboard`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx) | Hospital-wide clinical census monitoring active admissions and pending tasks. |
| **15** | **Medicine Master** | Pill | [`/medicine-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicineMaster/MedicineMaster.tsx) | Hospital drug formulary lookup for therapeutic substitutions. |

### Quadrant 4: Discharge & Certification
| Card # | Card Title | Icon | Target Route | Operational Action |
|:---:|:---|:---:|:---|:---|
| **16** | **Discharge Card** | LogOut | [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx) | Prepare comprehensive clinical discharge summary, hospital course, and advice. |
| **17** | **Certificate Template**| FileBadge | [`/certificate-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/CertificateTemplate/CertificateTemplate.tsx) | Generate custom institutional medical certificates for employers/schools. |
| **18** | **Echo Report** | HeartPulse | [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx) | Perform 2D Echocardiography study with chamber dimensions and doppler. |
| **19** | **Medical Certificate** | FileCheck2 | [`/medical-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicalCertificate/MedicalCertificate.tsx) | Issue official medical fitness and sickness leave certificates. |
| **20** | **MLC Certificate** | Scale | [`/mlc-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MlcCertificate/MlcCertificate.tsx) | Issue statutory Medico-Legal Injury Certificate for trauma and police cases. |

---

## 4. Phase 4: Inpatient Discharge, Billing & Bed Release

When the patient is clinically ready for discharge, the hospital executes a synchronized 4-step discharge protocol:

### Step 1: Authoring the Discharge Card ([`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx))
- Doctor opens Card 16 &rarr; [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx).
- Context (`admId`) auto-selects the patient.
- Doctor documents:
  - Final Diagnosis
  - Clinical Condition on Discharge (`Cured`, `Improved`, `Stable`, `DAMA`, `Referred`)
  - Brief Hospital Course & Operative Findings
  - Discharge Medications (Drug, dosage, timing)
  - Special Instructions (Diet, wound dressing, warning signs)
  - Follow-up Review Date (e.g. *After 7 days*)
- Doctor clicks **Save Discharge Card**. The record is saved in [`backend/data/discharges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/discharges.json).

### Step 2: Final Inpatient Billing ([`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx))
- Billing officer opens Card 6 &rarr; [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx).
- The billing engine automatically aggregates all financial line items:
  1. **Bed Charges**: Calculates `Days Admitted × Daily Bed Tariff` from [`beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json).
  2. **Doctor Rounds & Procedures**: Fetches all visits recorded in [`dr_visits_procedures.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/dr_visits_procedures.json) for this `admission_id`.
  3. **Surgery & OT Fees**: Fetches all surgical tariffs from [`ot_entries.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/ot_entries.json).
  4. **Diagnostic Tests**: Fetches completed pathology tests from [`investigations.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/investigations.json).
  5. **Total Gross Amount**: Sums all line items.
  6. **Advance Deposits Deduction**: Automatically queries [`deposits.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/deposits.json) and subtracts all advance vouchers credited to this admission.
  7. **Discount Allocation**: If authorized, applies discount amount with required Discount Remarks.
  8. **Net Payable Amount**: Computes final balance due.
- Billing officer clicks **Generate Final Inpatient Bill** (`BILL-XXXXXX`).

### Step 3: Payment Settlement & Financial Receipt ([`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx))
- Cashier opens Card 7 &rarr; [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx).
- Collects remaining net payable balance.
- Issues official Receipt (`REC-XXXXXX`) and marks invoice as `Paid in Full`.
- Cashier issues physical **Billing Clearance Gate Pass**.

### Step 4: Admission Closure & Bed De-Allocation
- Upon billing clearance, the admission status transitions from `Admitted` to `Discharged`.
- Discharge date and time are written to [`admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json).
- The backend automatically reconciles [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json):
  - `status`: Changes from `Occupied` back to `Available`.
  - `is_occupied`: Resets to `false`.
  - `current_admission_id`: Cleared to `null`.
  - `patient_name`: Cleared to `""`.
- The bed immediately appears green (`Vacant`) on [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx), ready for the next patient.
- Patient departs the hospital.

