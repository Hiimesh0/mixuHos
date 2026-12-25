# Business Rules

Inferred business rules from the screenshot analysis:

## 1. Patient Identification
- **Rule:** A patient has a unique hospital identifier (UHID) and a registration number.
- **Evidence:** `Indoor Register.jpg` shows UHID field alongside Registration.
- **Confidence:** HIGH

## 2. IPD Admissions
- **Rule:** An IPD admission must have an associated Bed and Room Type.
- **Evidence:** `Indoor Register.jpg` makes Bed No and Room Charge As prominent fields.
- **Confidence:** HIGH

## 3. Room Charges
- **Rule:** Room charges are linked to a specific Date and can involve a Corporate/Company rate (Cashless).
- **Evidence:** `Room Charges.jpg` includes "Take Rate Of Company" and "Company" column.
- **Confidence:** HIGH

## 4. Financial Transactions
- **Rule:** Deposits are tracked by Payment Mode (Cash, Bank) and Taken By (User).
- **Evidence:** `Deposite Entry.jpg`
- **Confidence:** HIGH
- **Potential impact:** Need strict audit logging for all deposit transactions.

## 5. Medico-Legal Cases (MLC)
- **Rule:** If a patient is marked as MLC, Police Station Name and Police Name are required.
- **Evidence:** `Indoor Register.jpg` MLC section.
- **Confidence:** HIGH

## 6. Billing and Discounts
- **Rule:** Discounts require authorization by a specific person.
- **Evidence:** `Billing.jpg` contains "Discount Authority By" and "Autorised Person".
- **Confidence:** HIGH

## 7. Operation Charges
- **Rule:** Operation charges depend on the Charge Type and Dr. Name.
- **Evidence:** `Operation Entry.jpg`.
- **Confidence:** HIGH

## UNKNOWN — REQUIRES CLIENT CONFIRMATION
- How are OPD visits converted to IPD admissions?
- Is stock management integrated with billing automatically?
- What are the exact rules for calculating "Package" operations?
