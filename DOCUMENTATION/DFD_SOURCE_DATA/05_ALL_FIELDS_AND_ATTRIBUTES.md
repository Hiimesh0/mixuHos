# DFD SOURCE DATA: ALL FIELDS AND ATTRIBUTES MAPPING

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-05`  

---

## 1. FORM FIELD ATTRIBUTES MASTER DICTIONARY

This document inventories all user input and output fields across the 24 core modules, detailing their data types, validation constraints, and persistence targets.

---

### GROUP 1: Patient Demographic & Registration Fields (`PatientRegistration.tsx`)

| Field Label | Internal Key | UI Type | Data Type | Req? | Default | Validation Rules | API / JSON Key | Display / Destination | Printed? |
|:---|:---|:---:|:---:|:---:|:---|:---|:---|:---|:---:|
| UHID | `uhid` | Text | String | **Auto** | Auto-seq | Unique `UHID-XXXX` | `uhid` | Patient Header, Barcode | **Yes (Barcode/Text)** |
| Registration Date | `regDate` | Date | String | **Req** | Today | YYYY-MM-DD | `registrationDate` | Table, Card, Case Paper | **Yes** |
| Category | `category` | Select | String | **Req** | `'General'` | Enum (General, Cash, TPA, Staff) | `category` | Header, Patient List | **Yes** |
| Title | `title` | Select | String | Opt | `'Mr.'` | Mr, Mrs, Ms, Mast, Baby | `title` | Patient Full Name | **Yes** |
| First Name | `firstName` | Text | String | **Req** | `''` | Min 2 chars, alphabetic | `firstName` | All Lists, Invoices, Rx | **Yes** |
| Middle Name | `middleName` | Text | String | Opt | `''` | Optional | `middleName` | Patient Record | **Yes** |
| Last Name | `lastName` | Text | String | Opt | `''` | Optional | `lastName` | All Lists, Invoices, Rx | **Yes** |
| Age | `age` | Number | Number | **Req** | `''` | Integer 0 to 125 | `age` | Context Bar, Badges | **Yes** |
| Age Unit | `ageUnit` | Select | String | Opt | `'Years'` | Years, Months, Days | `ageUnit` | Age Badge | **Yes** |
| Gender | `gender` | Select | String | **Req** | `'Male'` | Male, Female, Other | `gender` | Demographics Badge | **Yes** |
| Mobile No | `mobile` | Tel | String | **Req** | `''` | Exactly 10 digits | `mobile` | Search Filter, Bill Header | **Yes** |
| Alternate Phone | `altPhone` | Tel | String | Opt | `''` | 10 digits if present | `phone` | Demographic card | No |
| Address | `address` | Textarea | String | Opt | `''` | Max 250 chars | `address` | Patient Sheet | **Yes** |
| City | `city` | Text | String | Opt | `''` | Alphabetic | `city` | Patient List | **Yes** |
| Pin Code | `pincode` | Text | String | Opt | `''` | 6 numeric digits | `pincode` | Patient Sheet | No |
| Relative Name | `relativeName`| Text | String | Opt | `''` | Name string | `relativeName` | Inpatient Bed Card | **Yes** |
| Relation | `relation` | Select | String | Opt | `'Father'` | Father, Mother, Spouse, Son | `relation` | Inpatient Bed Card | **Yes** |
| Doctor Assigned | `doctorName` | Select | String | Opt | Primary Doc | Valid Doctor from DoctorMaster| `assignedDoctor` | Case Paper, OPD Queue | **Yes** |

---

### GROUP 2: Inpatient Admission Fields (`IndoorOption.tsx`)

| Field Label | Internal Key | UI Type | Data Type | Req? | Default | Validation Rules | API / JSON Key | Display / Destination | Printed? |
|:---|:---|:---:|:---:|:---:|:---|:---|:---|:---|:---:|
| IPD Number | `ipdNo` | Text | String | **Auto** | Auto-seq | Format `IPD-YYYY-XXXX` | `ipd_no` | Bed Card, Inpatient Bill | **Yes** |
| Admission Date | `admissionDate`| Date | String | **Req** | Today | Valid Date | `admission_date` | Summary Chart, Bill | **Yes** |
| Admission Time | `admissionTime`| Time | String | **Req** | Current | HH:MM | `admission_time` | Admission Sheet | **Yes** |
| Ward Name | `wardName` | Select | String | **Req** | `'General'` | Wards list | `ward_name` | Summary Chart, Bed Board | **Yes** |
| Room Type | `roomType` | Select | String | **Req** | `'GEN'` | RoomType PK | `room_type` | Inpatient Tariff | **Yes** |
| Bed Number | `bedNumber` | Select | String | **Req** | `''` | Status must be `Vacant` | `bed_number` | Bed Master, Inpatient Bill | **Yes** |
| Daily Bed Charge| `dailyCharge` | Number | Number | **Auto** | Rate from RT| Non-negative | `daily_bed_charge`| Inpatient Bill | **Yes** |
| Admitting Doctor| `doctor` | Select | String | **Req** | Default Doc | DoctorMaster FK | `admitting_doctor` | Summary Chart, Bill | **Yes** |
| Reference Doctor| `refDoctor` | Select | String | Opt | `''` | Optional Doctor | `reference_doctor`| Inpatient Chart | **Yes** |
| Provisional Diag| `diagnosis` | Textarea | String | Opt | `''` | Max 500 chars | `provisional_diagnosis` | Inpatient Chart | **Yes** |
| Initial Deposit | `initialDeposit`| Number| Number | Opt | `0` | >= 0 | `initial_deposit` | Inpatient Ledger, Receipt | **Yes** |

---

### GROUP 3: Doctor Visiting Rounds & Bedside Procedures (`DrVisitProcedure.tsx`)

| Field Label | Internal Key | UI Type | Data Type | Req? | Default | Validation Rules | API / JSON Key | Display / Destination | Printed? |
|:---|:---|:---:|:---:|:---:|:---|:---|:---|:---|:---:|
| Entry Date | `entryDate` | Date | String | **Req** | Today | YYYY-MM-DD | `entry_date` | Visit Table, Inpatient Bill | **Yes** |
| Entry Type | `entryType` | Select | String | **Req** | `'Doctor Visit'`| Doctor Visit, Procedure, Nursing | `entry_type` | Table Badge | **Yes** |
| Doctor Name | `doctorName` | Select | String | **Req** | First Active | Formatted title + name | `doctor_name` | Inpatient Ledger | **Yes** |
| Description / Head| `description`| Text | String | **Req** | Preset round | Non-empty | `head_description`| Inpatient Bill Line Item | **Yes** |
| Rate (Rs.) | `rate` | Number | Number | **Req** | `750` | >= 0 | `rate` | Table, Calculation | **Yes** |
| Quantity | `qty` | Number | Number | **Req** | `1` | >= 1 | `quantity` | Table, Calculation | **Yes** |
| Total Amount | Computed | Text | Number | **Auto** | `rate * qty` | Read-only | `amount` | Table, Patient Ledger Total| **Yes** |
| Clinical Remark | `remark` | Text | String | Opt | Stable note | Optional text | `remark` | Visit History Table | Optional |

---

### GROUP 4: Inpatient Financial Settlement & Billing (`InpatientBill.tsx`)

| Field Label | Internal Key | UI Type | Data Type | Req? | Default | Validation Rules | API / JSON Key | Display / Destination | Printed? |
|:---|:---|:---:|:---:|:---:|:---|:---|:---|:---|:---:|
| Invoice Number | `invoiceNo` | Text | String | **Auto** | Auto-seq | Format `INV-YYYY-XXXX` | `invoiceNo` | Bill Header | **Yes** |
| Bill Date | `billDate` | Date | String | **Req** | Today | YYYY-MM-DD | `billDate` | Bill Header | **Yes** |
| Bed Days Count | Computed | Number | Number | **Auto** | Discharge-Adm| >= 1 | `bed_days` | Bill Line Item | **Yes** |
| Total Bed Charge| Computed | Number | Number | **Auto** | Days * Rate | Read-only | `bed_charges` | Bill Table | **Yes** |
| Total Dr Visits | Computed | Number | Number | **Auto** | Sum(DVP) | Read-only | `visiting_charges` | Bill Table | **Yes** |
| Total Procedures| Computed | Number | Number | **Auto** | Sum(Proc) | Read-only | `procedure_charges`| Bill Table | **Yes** |
| OT Charges | Computed | Number | Number | **Auto** | Sum(OT) | Read-only | `ot_charges` | Bill Table | **Yes** |
| Gross Total | Computed | Number | Number | **Auto** | Sum all heads| Read-only | `grossAmount` | Summary Box | **Yes** |
| Advance Deposits| Computed | Number | Number | **Auto** | Sum(Deposits)| Read-only | `total_deposits` | Deduction Box | **Yes** |
| Discount Amount | `discount` | Number | Number | Opt | `0` | >= 0, <= Gross | `discount` | Inpatient Bill | **Yes** |
| Net Payable | Computed | Number | Number | **Auto** | Gross-Dep-Disc| Net balance due | `netAmount` | Cashier Payment Prompt | **Yes** |
| Payment Status | `status` | Select | String | **Req** | `'Paid'` | Paid, Partial, Pending | `paymentStatus` | Inpatient Ledger | **Yes** |

---

### GROUP 5: 2D Echocardiography Study Fields (`EchoReport.tsx`)

| Field Label | Internal Key | UI Type | Data Type | Req? | Default | Normal Adult Reference | API / JSON Key | Display / Destination | Printed? |
|:---|:---|:---:|:---|:---:|:---|:---|:---|:---|:---:|
| LVIDd | `lvidd` | Number | Number | Opt | `4.8` | 3.5 - 5.6 cm | `measurements.lvidd` | Echo Study Sheet | **Yes** |
| LVIDs | `lvids` | Number | Number | Opt | `3.2` | 2.0 - 4.0 cm | `measurements.lvids` | Echo Study Sheet | **Yes** |
| IVSd | `ivsd` | Number | Number | Opt | `1.0` | 0.6 - 1.1 cm | `measurements.ivsd` | Echo Study Sheet | **Yes** |
| LVPWd | `lvpwd` | Number | Number | Opt | `0.9` | 0.6 - 1.1 cm | `measurements.lvpwd` | Echo Study Sheet | **Yes** |
| Left Atrium | `la` | Number | Number | Opt | `3.4` | 2.0 - 4.0 cm | `measurements.la` | Echo Study Sheet | **Yes** |
| Aorta Root | `ao` | Number | Number | Opt | `3.0` | 2.0 - 3.7 cm | `measurements.ao` | Echo Study Sheet | **Yes** |
| Fractional Short| Computed | Number | Number | **Auto** | `((LVIDd-LVIDs)/LVIDd)*100` | 28 - 45 % | `measurements.fs` | Auto-calculated | **Yes** |
| Ejection Fraction| `ef` | Number | Number | **Req** | `62` | 55 - 75 % | `measurements.ef` | Primary Diagnostic KPI | **Yes** |
| Mitral Valve | `mitral` | Select | String | **Req** | `'Normal'` | Normal, MS, MR, Prolapse | `valves.mitral` | Valve Finding Block | **Yes** |
| Aortic Valve | `aortic` | Select | String | **Req** | `'Normal'` | Normal, AS, AR, Bicuspid | `valves.aortic` | Valve Finding Block | **Yes** |
| Study Status | `status` | Select | String | **Req** | `'Draft'` | Draft, Finalized | `status` | Report Header Badge | **Yes** |

