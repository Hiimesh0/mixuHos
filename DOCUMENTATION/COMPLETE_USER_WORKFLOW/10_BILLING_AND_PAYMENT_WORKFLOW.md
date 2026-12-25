# 10 — BILLING AND PAYMENT WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Inpatient & Outpatient Invoicing, Advance Deposits, Receipts, Part-Payments, Discounts & Financial Ledgers  
**Primary Operators**: Hospital Billing Clerks, Cashiers, TPA Mediclaim Executives, Accountants  
**Status**: **Authoritative Financial Standard**

---

## 1. Financial Architecture & Terminology Distinctions

In hospital accounting, confusing an advance deposit with a bill receipt causes severe ledger reconciliation errors. The Mixu Infosystem software enforces strict conceptual separation between 5 distinct financial documents:

```
+---------------------------------------------------------------------------------------------------+
|                              HOSPITAL FINANCIAL FLOW ARCHITECTURE                                 |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  1. ADVANCE DEPOSIT ENTRY (/deposit-entry)                                                        |
|     - Collected BEFORE or DURING hospitalization.                                                 |
|     - Stored in backend/data/deposits.json (DEP-XXXXXX).                                          |
|     - Represents a liability / credit balance held on behalf of the patient.                     |
|                                                                                                   |
|  2. BILL / INVOICE GENERATION (/billing for OPD, /inpatient-bill for IPD)                         |
|     - Aggregates clinical, surgical, bed, and diagnostic services into an itemized tax invoice.   |
|     - Stored in backend/data/bills.json (BILL-XXXXXX).                                            |
|     - Automatically applies deposit credits: Gross - Deposits - Discount = Net Payable.         |
|                                                                                                   |
|  3. FINANCIAL RECEIPT GENERATION (/inpatient-receipt)                                             |
|     - Issued WHEN cash, card, or UPI is collected to settle an outstanding bill.                  |
|     - Stored in backend/data/inpatient_receipts.json (REC-XXXXXX).                                |
|     - Decreases patient accounts receivable to zero; acts as official gate pass.                  |
|                                                                                                   |
|  4. PART PAYMENT INSTALLMENT ENTRY (/part-payment)                                                |
|     - Used when patient settles large surgical bills in multiple installments.                    |
|     - Tracks running balance: Total Billed - Total Installments Paid = Balance Due.               |
|                                                                                                   |
|  5. INVOICE PREVIEW & A4 PRINTING (/bill-preview)                                                 |
|     - High-resolution, NABH-compliant print preview with tax breakdown and institutional seal.    |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Inpatient Final Billing Protocol ([`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx))

### Step 1: Loading Inpatient Context
- Open [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx) (or click Card 6 on `/indoor-option`).
- Pick the admitted patient. The system queries [`backend/data/admissions.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/admissions.json) and displays:
  - Patient Full Name, Age, Sex, UHID, IPD Number
  - Admission Date, Ward Name, Bed Number, Admitting Consultant

### Step 2: Automated Service Charge Aggregation
The billing engine automatically compiles 5 independent charge categories:

1. **Bed & Nursing Rent**:
   $$\text{Bed Days} = \max(1, \text{Discharge Date} - \text{Admission Date})$$
   $$\text{Total Bed Charge} = \text{Bed Days} \times \text{Daily Room Rate from beds.json}$$
2. **Doctor Consultations & Bedside Procedures**:
   - Queries [`dr_visits_procedures.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/dr_visits_procedures.json) for `admission_id`.
   - Aggregates all consultant rounds, night visits, and bedside nursing procedures.
3. **Operation Theatre & Surgical Fees**:
   - Queries [`ot_entries.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/ot_entries.json) and [`operation_charges.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/operation_charges.json).
   - Aggregates surgeon fees, assistant fees, anesthesia charges, and OT equipment usage.
4. **Pathology & Diagnostic Investigations**:
   - Queries [`investigations.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/investigations.json) for all completed tests.
5. **Gross Total Computation**:
   $$\text{Gross Total} = \text{Bed Rent} + \text{Visits} + \text{Procedures} + \text{OT} + \text{Diagnostics}$$

### Step 3: Advance Deposit Offset
- The system inspects [`deposits.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/deposits.json) for all vouchers matching `admission_id`.
- Automatically displays a line item: `Less: Advance Deposits Paid: (Rs. XX,XXX.XX)`.
- If deposits exceed gross charges, the system calculates a **Refund Due to Patient**.

### Step 4: Applying Discounts & Mandatory Justification
- If a discount is authorized by the Hospital Superintendent:
  - Enter the discount amount in **Discount (Rs.)** (or discount percentage).
  - **MANDATORY POLICY**: Enter the clinical or administrative reason in **Discount Remarks** (e.g. *Director authorized 10% concession for senior citizen / BPL category*).
  - The system blocks invoice finalization if a discount is entered without a remark.

### Step 5: Final Settlement Calculation
$$\text{Net Payable} = \text{Gross Total} - \text{Total Deposits Paid} - \text{Authorized Discount}$$
- Select Payment Method: `Cash`, `Credit Card`, `Debit Card`, `UPI`, `Net Banking`, `TPA Mediclaim`.
- Click **Save & Generate Inpatient Bill**.
- Invoice is generated with unique number `BILL-XXXXXX` and stored in [`backend/data/bills.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/bills.json).

---

## 3. Inpatient Receipt Protocol ([`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx))

Once a bill is generated with a remaining balance due, the cashier issues an official receipt:
1. Open [`/inpatient-receipt`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientReceipt/InpatientReceipt.tsx) (or click Card 7 on `/indoor-option`).
2. Select the generated Inpatient Bill `BILL-XXXXXX`.
3. The screen loads Bill Gross Amount, Prior Deposits Deducted, and Net Balance Due.
4. Enter **Amount Received (Rs.)**. If paying in full, click the quick button **Paid in Full**.
5. Enter Transaction Details:
   - For UPI: Enter UPI Transaction Reference / UTR Number.
   - For Card: Enter Card Last 4 Digits & Authorization Code.
   - For TPA: Enter Insurance Claim Settlement Approval Number.
6. Click **Generate Receipt**.
7. The system writes `REC-XXXXXX` into [`backend/data/inpatient_receipts.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/inpatient_receipts.json).
8. The cashier prints the official stamped hospital receipt and issues the **Gate Clearance Pass**.

---

## 4. Installment Part Payments ([`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx))

For major surgeries (e.g. Total Knee Replacement, Coronary Bypass) where the family settles bills in multiple stages:
1. Open [`/part-payment`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PartPayment/PartPayment.tsx).
2. Select the patient's invoice.
3. The ledger displays:
   - Original Inpatient Bill Amount: `Rs. 1,50,000.00`
   - Total Prior Installments Paid: `Rs. 50,000.00`
   - Current Balance Outstanding: `Rs. 1,00,000.00`
4. Enter current installment payment (e.g., `Rs. 50,000.00`), date, payment mode, and notes.
5. Click **Record Part Payment**.
6. The system updates the ledger; remaining balance recalculates to `Rs. 50,000.00`.

---

## 5. Outpatient (OPD) Quick Billing ([`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx) & Registration Modal)

For routine outpatient visits, billing is performed either in the inline modal on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) or in the dedicated [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx) portal:
1. Patient's consulting doctor fee is auto-loaded (e.g. *Rs. 500*).
2. Operator adds line items using the service dropdown:
   - `OPD Consultation`: Rs. 500
   - `Injection Administration`: Rs. 100
   - `ECG Recording`: Rs. 300
   - `Dressing (Medium)`: Rs. 250
3. Select payment mode (`Cash` / `UPI`), enter received amount, and click **Print Bill (A4 PDF)**.
4. Generates standard tax invoice on [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx).

