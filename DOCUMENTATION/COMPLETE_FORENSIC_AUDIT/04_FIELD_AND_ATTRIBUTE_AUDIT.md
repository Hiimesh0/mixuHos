# FORENSIC AUDIT REPORT 04: FIELD AND ATTRIBUTE LEVEL AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Field-by-Field Audit of Data Types, Input Constraints, Normalization, and Logical Flaws  

---

## 1. Executive Summary of Field Audits

A systematic forensic inspection was conducted across all 46 forms and data models. While essential fields such as Patient Name, UHID, and Mobile Number are enforced with mandatory validation rules, several data-type and normalization risks were identified that require hardening before migrating from flat JSON files to a relational MySQL database.

---

## 2. Granular Field-Level Audit Matrix

| Module / Component | Field Name | Frontend Control | Validation Rule in UI | Stored JSON Key | Stored Data Type | Audit Finding & Logical Risk | Severity |
|:---|:---|:---|:---|:---|:---|:---|:---:|
| `PatientRegistration` | `uhid` | Text (Readonly) | Auto-generated prefix `UHID-` | `uhid` | `String` | Formatted cleanly as `UHID-1058`. No duplicates detected across 58 patients. | Pass |
| `PatientRegistration` | `firstName` | Text Input | Required, min 2 chars | `firstName` | `String` | Validated; properly trims whitespace. | Pass |
| `PatientRegistration` | `age` | Number Input | Required, 0 to 130 | `age` | `String` (in JSON) | Stored as string (`"33"`) rather than integer (`33`). Requires integer casting for MySQL. | P2 |
| `PatientRegistration` | `ageUnit` | Dropdown | 'Years', 'Months', 'Days' | `ageUnit` | `String` | Properly defaults to 'Years'. | Pass |
| `PatientRegistration` | `birthDate` | Datepicker | Cannot be in future | `birthDate` | `String` (YYYY-MM-DD) | Bi-directional calculation with `age` works properly. | Pass |
| `PatientRegistration` | `mobile` | Tel Input | Required, 10 digits | `mobile` | `String` | Accepts 10 digits; allows international digits without strict E.164 normalization. | P3 |
| `PatientRegistration` | `email` | Email Input | Optional, regex format | `email` | `String` | Optional format validation passes. | Pass |
| `PatientRegistration` | `aadharNo` | Text Input | Optional | `aadharNo` | `String` | Stored as unmasked 12-digit string without Verhoeff checksum algorithm validation. | P3 |
| `PatientRegistration` | `hospitalDoctor` | Dropdown | Optional | `hospitalDoctor` | `String` (Name) | Stores doctor name string rather than `doctor_id`. Breaks if doctor name changes. | P1 |
| `Billing` | `invoiceNo` | Text (Readonly) | Auto-generated prefix `OPD` | `invoiceNo` | `String` | Formatted as `OPD2627/6101`. Increments sequence monotonically. | Pass |
| `Billing` | `subtotal` | Number Input | Auto-calculated | `subtotal` | `Number` (Float) | Sum of cart items rates * quantities. Mathematically accurate. | Pass |
| `Billing` | `discountType` | Radio/Select | 'fixed' or 'percent' | `discountType` | `String` | Toggles calculation logic correctly. | Pass |
| `Billing` | `discountAmount` | Number Input | Discount <= Subtotal | `discountAmount` | `Number` (Float) | Enforces cap so discount cannot exceed bill subtotal. | Pass |
| `Billing` | `netAmount` | Readonly | subtotal - discount | `netAmount` | `Number` (Float) | Computed cleanly with no floating-point rounding errors. | Pass |
| `InpatientBill` | `billNo` | Text Input | Auto-generated | `billNo` | Not Persisted | **PHANTOM SAVE**: Not written to `bills.json` due to runtime exception. | P0 |
| `InpatientBill` | `advancePaid` | Readonly Display | Sum of deposits | `advancePaid` | `Number` | Pulls from `deposits.json` correctly. | Pass |
| `InpatientBill` | `netPayable` | Readonly Display | Total - Deposits | `netPayable` | `Number` | Calculates properly in UI. | Pass |
| `DepositEntry` | `amount` | Number Input | Required, > 0 | `amount` | `Number` (Float) | Correctly parses numeric value before POST. | Pass |
| `DepositEntry` | `payment_mode` | Dropdown | Cash, UPI, Card, Cheque | `payment_mode` | `String` | Controlled enum set. | Pass |
| `DoctorMaster` | `drRegNo` | Text Input | Optional | `drRegNo` | `String` | Free-text input without State Medical Council format verification. | P3 |
| `DoctorMaster` | `charge` | Number Input | Required, >= 0 | `charge` | `Number` (Float) | OPD consultation fee stored as float. | Pass |
| `DoctorMaster` | `erCharge` | Number Input | Optional | `erCharge` | `Number` (Float) | Emergency consultation fee stored as float. | Pass |
| `DoctorMaster` | `visitingCharge` | Number Input | Optional | `visitingCharge` | `Number` (Float) | Inpatient bedside visit fee stored as float. | Pass |
| `DoctorMaster` | `otCharges` | Number Input | Optional | `otCharges` | `Number` (Float) | Operating theatre base charge stored as float. | Pass |
| `MedicineMaster` | `mrp` | Number Input | Required, >= 0 | `mrp` | `Number` (Float) | Maximum Retail Price validated. | Pass |
| `MedicineMaster` | `purchaseRate` | Number Input | Required, purchase <= mrp | `purchaseRate` | `Number` (Float) | Validated against MRP. | Pass |
| `DrVisitProcedure`| `charges` | Number Input | Optional | `charges` | `Number` (Float) | Accrued charge stored as float. | Pass |
| `DrVisitProcedure`| `doctor_name` | Dropdown | Required | `doctor_name` | `String` | Stores uppercase doctor name (`"Dr. NILESH MAHALE"`); lacks `doctor_id`. | P1 |
| `OtEntry` | `surgery_date` | Datepicker | Required | `surgery_date` | `String` (YYYY-MM-DD) | Validated ISO date format. | Pass |
| `OtEntry` | `charges` | Number Input | Optional | `charges` | `Number` (Float) | Surgical procedure fee stored as float. | Pass |
| `DischargeCard` | `condition_on_discharge` | Dropdown | Recovered, Stable, Relieved | `condition_on_discharge` | `String` | Controlled enum options. | Pass |
| `EchoReport` | `lvef` | Text Input | Required | `lvef` | `String` (e.g. "55 %") | Stored as string with unit suffix (`"55 %"`) instead of pure numeric percentage (`55.0`). | P2 |
| `EchoReport` | `septum` | Text Input | Optional | `septum` | `String` (e.g. "10") | Stored as string (`"10"`) instead of numeric millimetres (`10.0`). | P2 |
| `EchoReport` | `pWall` | Text Input | Optional | `pWall` | `String` (e.g. "10") | Stored as string (`"10"`) instead of numeric millimetres (`10.0`). | P2 |
| `EchoReport` | `lvidd` | Text Input | Optional | `lvidd` | `String` (e.g. "44") | Stored as string (`"44"`) instead of numeric millimetres (`44.0`). | P2 |
| `EchoReport` | `lvids` | Text Input | Optional | `lvids` | `String` (e.g. "28") | Stored as string (`"28"`) instead of numeric millimetres (`28.0`). | P2 |

---

## 3. Structural Field Deficiencies for MySQL Migration

1. **Inconsistent Numeric Types**: Numerous fields representing quantitative measurements (e.g. `age` in `patients.json`, and echo dimensions `septum`, `pWall`, `lvidd`, `lvids` in `echo_reports.json`) are stored as strings rather than integer/decimal types. When migrating to MySQL, these must be transformed to `INT` and `DECIMAL(5,2)` to permit range queries (`WHERE age BETWEEN 18 AND 65`).
2. **Missing Normalization on Enum Values**: Gender is stored inconsistently across files:
   - `patients.json`: `"gender": "Male"`
   - `bills.json`: `"sex": "Male"`
   - `echo_reports.json`: `"sex": "Male"`
   A unified standard (`gender` ENUM: `'Male'`, `'Female'`, `'Other'`) is required.

