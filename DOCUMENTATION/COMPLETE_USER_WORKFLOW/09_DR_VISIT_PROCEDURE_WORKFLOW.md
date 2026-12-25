# 09 — DOCTOR VISIT & PROCEDURE WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Portal**: [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx)  
**Primary Operators**: Inpatient Ward Nurses, Nursing Supervisors, Resident Doctors (RMOs), Billing Clerks  
**Status**: **Authoritative Operational Standard (100% Fixed & Verified)**

---

## 1. Operational Scope & Clinical Purpose

The **Doctor Visit & Procedure Log** tracks all professional medical and nursing services delivered at the patient's bedside throughout an inpatient hospitalization. It serves two clinical and administrative functions:
1. **Clinical Audit**: Timestamps which specialist visited the patient, at what time, and what clinical instructions were left.
2. **Billing Aggregation**: Automatically records the visiting fee or procedural charge against the patient's active admission, ensuring 100% capture of billable hospital services for the final inpatient bill.

```
+---------------------------------------------------------------------------------------------------+
|                        DOCTOR VISIT & PROCEDURE LOGGING TOPOLOGY                                  |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  [ INPATIENT CONTEXT ] ---> Transferred from /indoor-option or selected from dropdown             |
|                             (Filters active admissions in admissions.json)                        |
|                                                                                                   |
|  [ QUICK ACTION BUTTONS ]                                                                         |
|  - [+ + Dr. Visit]   --> Auto-fills Consultant Round, Rate: Rs. 750, Qty: 1                        |
|  - [+ + Procedure]  --> Auto-fills Bedside Procedure, Rate: Rs. 350, Qty: 1                       |
|                                                                                                   |
|  [ DATA CAPTURE FORM ]                                                                            |
|  - Date: DD-MM-YYYY                                                                               |
|  - Entry Type: Doctor Visit / Bedside Procedure / Nursing                                         |
|  - Specialist: Dropdown from backend/data/doctors.json                                            |
|  - Description: Service Head (e.g. Daily Consultant Round & Patient Review)                       |
|  - Tariff: Rate (Rs.) x Quantity = Total Amount (Rs.)                                             |
|  - Notes: Clinical progress notes / Bedside observation remarks                                  |
|                                                                                                   |
|  [ ACTION ] --------------> Click [ Save Doctor Visit / Procedure ]                               |
|                                                                                                   |
|  [ PERSISTENCE ] ---------> Written to backend/data/dr_visits_procedures.json (DVP-XXXXXX)        |
|  [ LIVE CHARGES TALLY ] --> "Total Visits/Proc Charges: Rs. X,XXX.XX" updates immediately         |
|  [ FINAL BILL SYNC ] -----> Automatically aggregates into /inpatient-bill                         |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Step-by-Step Operating Guide

### Step 1: Open the Module & Select Inpatient Context
There are two standard ways to open the page:
1. **Via Indoor Option Hub (Recommended)**:
   - On [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx), select the active patient from the top dropdown.
   - Click **Card 10: Dr. Visit & Procedure**.
   - The module opens with the exact patient pre-selected via URL parameters (`?admId=ADM-XXXXXX&uhid=UHID-XXXX&ipd=IPD2627/XXXX`).
2. **Via Sidebar Navigation**:
   - In the sidebar, under *Other Modules &rarr; Clinical Care & Inpatient Operations*, click **Dr. Visit & Procedure**.
   - Use the top dropdown `-- Select Inpatient --` to pick the desired admitted patient. Each option displays:  
     `IPD No | Patient Name (Ward - Bed Number)` (e.g. `IPD2627/1001 | TestBillPatient (General - GEN-01)`).

---

### Step 2: Logging Services (Form Fields)

The module provides an inline form card with high-speed keyboard navigation:

| Field Name | Type | Options / Formats | Operational Rules |
| :--- | :---: | :---: | :--- |
| **Date \*** | Date Picker | `DD-MM-YYYY` | Defaults to today's date (`16-11-2026`). Can be adjusted if logging retrospective night rounds. |
| **Entry Type** | Dropdown | `Doctor Visit / Round`<br>`Bedside Procedure`<br>`Nursing / Dressing` | Determines financial categorization. Visits reflect physician honorarium; procedures reflect hospital clinical charges. |
| **Doctor / Specialist \***| Dropdown | Active Doctors from `doctors.json` | Select attending physician or visiting specialist (e.g., *Dr. Nilesh Mahale (Consultant Physician)*). Titles are cleanly normalized with single prefix. |
| **Description / Service Head \*** | Text Input | Standard clinical service heads | Pre-fills with *Daily Consultant Round & Patient Review*, *Emergency Night Review*, *Wound Dressing*, *Foley Catheterization*, *Central Line Insertion*. |
| **Rate (Rs.) \*** | Number | Numerical amount | Unit charge for one visit or procedure (e.g. `750` for consultant round, `350` for nursing procedure). |
| **Qty** | Number | Integer (Default: `1`) | Number of times service was delivered during the shift. |
| **Total Amount (Rs.)** | Calculated | Read-Only | Automatically calculates: $\text{Rate} \times \text{Qty}$. |
| **Remark / Notes** | Text Area | Clinical text | Record vital signs, patient progress, drug changes, or reasons for emergency rounds. |

---

### Step 3: Fast-Track Quick Action Buttons

To eliminate typing during busy morning ward rounds, two pre-configured quick buttons are available at the top right of the selector bar:

1. **`+ + Dr. Visit` Button**:
   - Immediately sets Entry Type to `Doctor Visit / Round`.
   - Sets Description to `Daily Consultant Round & Patient Review`.
   - Sets Rate to `750` and Qty to `1` (Total: Rs. 750.00).
   - Sets Default Remark to `General status stable. Vital monitoring continue.`
2. **`+ + Procedure` Button**:
   - Immediately sets Entry Type to `Bedside Procedure`.
   - Sets Description to `Bedside Nursing & Procedural Care`.
   - Sets Rate to `350` and Qty to `1` (Total: Rs. 350.00).
   - Sets Default Remark to `Procedure completed under aseptic conditions.`

---

### Step 4: Saving the Record & Verifying Ledger
1. Click the primary button: **Save Doctor Visit / Procedure** (or press `Enter`).
2. The button state changes to `Saving...`.
3. The frontend sends an HTTP POST request to [`/api/dr-visits-procedures/`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/urls.py) with the normalized payload:
   - `admission_id`, `uhid`, `ipd_no`, `patient_name`, `entry_date`, `entry_type`, `doctor_name`, `doctor_id`, `head_description`, `rate`, `quantity`, `amount`, `bed_no`, `ward_name`, `remark`.
4. The backend generates the sequential ID (`DVP-000023`), locks [`backend/data/dr_visits_procedures.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/dr_visits_procedures.json), and appends the record.
5. The UI updates instantaneously:
   - Green notification banner: `✓ Saved Doctor Visit: 'Daily Consultant Round & Patient Review' - Rs. 750`
   - Top badge **Total Visits/Proc Charges: Rs. X,XXX.XX** updates immediately to reflect the new cumulative sum.
   - The visit row appears at the top of the historical data table below.

---

## 3. Inpatient Data Table & Itemized History

The bottom section of the screen presents an audit table of all services recorded for the active admission:

| Entry Date | Type | Specialist | Description / Head | Rate | Qty | Total Amount | Bed / Ward | Notes / Remarks |
|:---:|:---:|:---|:---|:---:|:---:|:---:|:---:|:---|
| `16-11-2026` | `Doctor Visit` | Dr. Nilesh Mahale | Daily Consultant Round | Rs. 750 | 1 | **Rs. 750.00** | Bed GEN-01 (General) | Vital monitoring continue. |
| `15-11-2026` | `Procedure` | Dr. Ritesh Shah | Ryle's Tube Insertion | Rs. 400 | 1 | **Rs. 400.00** | Bed GEN-01 (General) | Inserted without complications. |
| `14-11-2026` | `Doctor Visit` | Dr. Nilesh Mahale | Admission Emergency Review | Rs. 800 | 1 | **Rs. 800.00** | Bed GEN-01 (General) | Acute abdominal pain evaluated. |

---

## 4. Integration with Other Inpatient Modules

- **Inpatient Bill ([`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx))**:
  When the final bill is calculated, the billing engine queries [`dr_visits_procedures.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/dr_visits_procedures.json) for all records matching `admission_id`. They are itemized under the bill section **"Doctor Visits, Consultations & Nursing Procedures"**.
- **Indoor Summary Chart ([`/indoor-summary`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx))**:
  Reflects daily cumulative visiting expenditure across the patient's stay.
- **Patient Past Info ([`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx))**:
  All historical visits and procedures remain archived for clinical review during future admissions.

