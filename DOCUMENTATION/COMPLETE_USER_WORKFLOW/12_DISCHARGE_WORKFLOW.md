# 12 — INPATIENT DISCHARGE WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Portal**: [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx)  
**Primary Operators**: Attending Physicians, Resident Medical Officers (RMOs), Ward In-Charges, Cashiers, Medical Records Officers  
**Status**: **Authoritative Clinical & Operational Standard**

---

## 1. Discharge Lifecycle Architecture

Discharge is the critical transition point where active inpatient hospitalization concludes. It involves clinical evaluation, medication reconciliation, financial settlement, statutory certification, and real-time hospital bed de-allocation.

```
+---------------------------------------------------------------------------------------------------+
|                                  INPATIENT DISCHARGE PROTOCOL                                     |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  STAGE 1: CLINICAL AUTHORIZATION & DISCHARGE SUMMARY (/discharge-card)                            |
|  - Treating Consultant declares patient medically fit for discharge.                             |
|  - RMO/Doctor opens /discharge-card (or Indoor Option Card 16).                                   |
|  - Enters Final Diagnosis, Hospital Course, Operative Summary, Discharge Advice.                  |
|  - Sets Discharge Condition: Cured / Improved / Stable / DAMA / Expired.                         |
|  - Sets Follow-Up Date and Warning Signs.                                                        |
|  - Record written to backend/data/discharges.json (DIS-XXXXXX).                                   |
|                                                                                                   |
|  STAGE 2: WARD NURSING AUDIT                                                                      |
|  - Ward nurse reconciles take-home medications.                                                   |
|  - Removes peripheral IV lines, Foley catheters, and surgical drains.                            |
|  - Checks surgical dressing and confirms patient mobility.                                        |
|                                                                                                   |
|  STAGE 3: FINANCIAL RECONCILIATION & CLEARANCE (/inpatient-bill & /inpatient-receipt)               |
|  - Billing officer finalizes consolidated invoice (/inpatient-bill).                              |
|  - Cashier collects remaining balance and issues Receipt (/inpatient-receipt).                    |
|  - Issues stamped "Billing Clearance Gate Pass".                                                  |
|                                                                                                   |
|  STAGE 4: STATUTORY CERTIFICATION (Optional)                                                      |
|  - Medical Leave Certificate (/medical-certificate) issued for working patients.                 |
|  - MLC Injury Certificate (/mlc-certificate) finalized if road trauma or police case.             |
|  - Death Certificate (/death-certificate) issued if demise occurred.                             |
|                                                                                                   |
|  STAGE 5: SYSTEM CLOSURE & BED DE-ALLOCATION                                                      |
|  - Admission status transitions from 'Admitted' to 'Discharged' in admissions.json.               |
|  - Inpatient bed status in beds.json resets from 'Occupied' to 'Available'.                       |
|  - Bed turns green on /room-status live board.                                                    |
|  - Patient departs hospital with Discharge Folder.                                                |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Step-by-Step Operating Guide

### Step 1: Open the Discharge Card Module
1. From [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx), select the active patient and click **Card 16: Discharge Card**.
2. Alternatively, in the sidebar under *Other Modules &rarr; Clinical Care & Inpatient Operations*, click **Discharge Card**.
3. Select the patient from the top dropdown. The system auto-populates:
   - Patient Name, Age, Sex, UHID, IPD Number
   - Admission Date, Days Admitted, Ward Name, Bed Number, Admitting Doctor

---

### Step 2: Form Documentation & Clinical Sections

| Field / Section | Input Type | Description & Standards |
| :--- | :---: | :--- |
| **Discharge Date & Time** | DateTime | Defaults to current timestamp (`16-11-2026 14:00`). Can be adjusted if preparing night discharge. |
| **Final Diagnosis** | Text Input / Area | Definitive clinical diagnosis established during the hospital stay (e.g., *Acute Appendicitis with Localized Peritonitis - Post Appendectomy*). |
| **Condition on Discharge** | Dropdown | **Mandatory Standard Categories**:<br>• `Cured`: Complete clinical recovery.<br>• `Improved`: Patient improved; convalescing at home.<br>• `Stable`: Chronic condition stabilized.<br>• `DAMA`: Discharged Against Medical Advice (requires signed consent).<br>• `Absconded`: Patient left ward without medical authorization.<br>• `Referred`: Transferred to tertiary care/government facility.<br>• `Expired`: Patient demise in hospital. |
| **Brief Clinical History** | Text Area | Summary of presenting symptoms at admission. |
| **Operative Findings & Course** | Text Area | Surgical details (if operated), intra-op findings, ICU course, response to IV antibiotics. |
| **Investigation Highlights** | Text Area | Key lab summaries (e.g. *Post-op Hb: 12.8, TLC normalized to 7,400, Creatinine: 0.9*). |
| **Discharge Medications** | Multi-row Table | Prescription drugs for home care: Name, Dosage (1-0-1), Food timing (After Food), and Duration (days). |
| **Discharge Advice & Restrictions** | Multi-Select / Text | Standard lifestyle rules loaded from [`/advice-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/AdviceMaster/AdviceMaster.tsx) (e.g. *High protein diet, avoid heavy lifting for 3 weeks, keep wound clean & dry*). |
| **Urgent Warning Signs** | Text Area | Red-flag symptoms prompting immediate emergency room return (e.g. *High fever > 101°F, persistent vomiting, wound bleeding, severe chest pain*). |
| **Follow-Up Consultation** | Date Picker / Text | Scheduled date to see consultant for suture removal or review (e.g. *Review in OPD on 23-11-2026*). |

---

### Step 3: Saving the Clinical Discharge Card
1. Review all clinical instructions for clarity and completeness.
2. Click **Save Discharge Card**.
3. The system generates unique ID (`DIS-XXXXXX`) and writes the record atomically into [`backend/data/discharges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/discharges.json).
4. Click **Print Discharge Card (A4 PDF)** to generate the official multi-page clinical discharge document featuring institutional crest, NABH accreditation badge, and doctor signature space.

---

### Step 4: Financial Clearance Protocol
1. After the Discharge Card is saved, the patient attendants take the file to the Inpatient Billing Counter.
2. The billing officer navigates to [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx).
3. The billing engine verifies that all doctor visits, bedside procedures, surgeries, and bed days are included.
4. Total advance deposits are credited; net balance is computed.
5. Inpatient Bill is finalized (`BILL-XXXXXX`).
6. Cashier opens [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx), collects remaining balance, issues receipt (`REC-XXXXXX`), and stamps the **Discharge Gate Pass**.

---

### Step 5: System Bed De-Allocation & Final Release
1. When billing clearance is confirmed, the system updates [`backend/data/admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json):
   - `status`: Changes from `Admitted` to `Discharged`.
   - `discharge_id`: Linked to `DIS-XXXXXX`.
   - `discharge_date`: Timestamped.
2. The backend storage manager automatically triggers bed reconciliation in [`backend/data/beds.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/beds.json):
   - `status`: Transitions from `Occupied` back to `Available`.
   - `is_occupied`: Resets to `false`.
   - `current_admission_id`: Set to `null`.
   - `patient_name`: Set to `""`.
3. The bed immediately returns to vacant status on [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx). Housekeeping is alerted to sanitize the room for the next admission.
4. The patient departs the hospital.

