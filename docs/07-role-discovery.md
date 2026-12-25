# Role Discovery

Based on the menu options and workflows, the following user roles are hypothesized:

## 1. Reception / Registration
- **Evidence:** `Indoor Register.jpg`
- **Actions:** Register patients, admit patients, collect basic demographic and MLC data.
- **Confidence:** HIGH

## 2. Billing / Cashier
- **Evidence:** `Billing.jpg`, `Deposite Entry.jpg`, `Part Payment.jpg`
- **Actions:** Collect deposits, apply authorized discounts, generate final bills, issue receipts.
- **Sensitive operations:** Taking cash, applying discounts, deleting charges (requires OTP).
- **Confidence:** HIGH

## 3. Clinical Staff / Doctor
- **Evidence:** `Discharge Carde.jpg`, `Add-Visit- Procedure Charges Entry.jpg`, `Operation Entry.jpg`
- **Actions:** Write discharge summaries, prescribe investigations, enter operation details.
- **Confidence:** HIGH

## 4. Laboratory / Diagnostics Tech
- **Evidence:** `Investigation Report` folder.
- **Actions:** View ordered tests, enter test results into templates, print reports.
- **Confidence:** HIGH

## 5. Administrator / Management
- **Evidence:** `Master` folder, "Discount Authority By" in `Billing.jpg`.
- **Actions:** Configure beds, rooms, charge masters, authorize significant discounts, view summary dashboards.
- **Confidence:** HIGH
