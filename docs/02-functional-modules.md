# Functional Modules

Based on the screenshot analysis, the following functional modules are discovered:

## 1. Patient Registration & IPD Management
- **Module Name:** IPD Management
- **Evidence:** `Indoor Register.jpg`, `Room Status.jpg`, `Discharge Carde.jpg`
- **Screens:** Indoor Register, Room Status, Discharge Card
- **Purpose:** Manage inpatient admissions, demographics, bed allocations, and discharges.
- **Inputs:** Patient details, DOA, Under Care Dr, MLC info.
- **Outputs:** IPD Number, Admission slip, Discharge card.
- **Related modules:** Billing, Master (Beds/Rooms).
- **Potential entities:** Patient, IPD_Admission, Bed, Room.

## 2. Billing & Finance
- **Module Name:** Financial & Billing Module
- **Evidence:** `Billing.jpg`, `Deposite Entry.jpg`, `Part Payment.jpg`, `E_billing.jpg`, `F_Bill.jpg`, `IPD Summary Charge.jpg`
- **Screens:** Billing, Deposit Entry, Part Payment, E-billing
- **Purpose:** Handle patient deposits, record service charges, generate bills and receipts.
- **Inputs:** Cash/Card amounts, Service items, Discounts.
- **Outputs:** Receipts, Final Bills.
- **Related modules:** IPD Management, OPD Management, Insurance.
- **Potential entities:** Bill, Bill_Item, Deposit, Receipt.

## 3. Clinical & Operations (OT)
- **Module Name:** Clinical & OT Management
- **Evidence:** `Operation Entry.jpg`, `Ot Entry.jpg`, `Operation Entry By Package.jpg`, `Add-Visit- Procedure Charges Entry.jpg`
- **Screens:** Operation Entry, OT Entry, Visit & Procedure
- **Purpose:** Log surgeries, procedures, and daily doctor visits for IPD patients.
- **Inputs:** Dr Name, Operation Group, Notes, Visit Type.
- **Outputs:** Operation Charges, Clinical notes.
- **Related modules:** IPD Management, Billing.
- **Potential entities:** Operation_Record, Doctor_Visit.

## 4. Diagnostics & Investigations
- **Module Name:** Laboratory & Diagnostics
- **Evidence:** `Investigation To Ordered.jpg`, `Investigation Report/Echo Report.jpg`, `Today Report Dasbord.jpg`
- **Screens:** Investigation Order, Report Dashboard, Echo Report
- **Purpose:** Order lab tests and enter diagnostic reports.
- **Inputs:** Investigation Name, Patient ID, Test Results.
- **Outputs:** Test Reports.
- **Related modules:** IPD Management, OPD Management.
- **Potential entities:** Investigation_Order, Investigation_Result.

## 5. Master Data Management
- **Module Name:** Master Configuration
- **Evidence:** `/Master` directory contents (`Dr Master.jpg`, `Department Master.jpg`, `Bed Master.jpg`)
- **Screens:** Doctor Master, Bed Master, Charge Master, etc.
- **Purpose:** Configure system-wide lookup data.
- **Related modules:** All modules.

## 6. Document & Certificate Management
- **Module Name:** Certificates
- **Evidence:** `/Certificate` directory (`Deth Certi.jpg`, `Medical Certi.jpg`)
- **Purpose:** Generate standard hospital certificates.
