# MIXU INFOSYSTEM — FIELD AND ATTRIBUTE DATA MAPPING SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `FIELD-MAP-07`  
**Status:** Comprehensive Field-Level Attribute Audit  

---

## 1. COMPREHENSIVE FIELD MAPPING MASTER TABLE

This master mapping specifies the exact data transformation from frontend UI inputs to API payload properties, backend models, and persistent JSON keys.

| Page / Component | Field Label | Input Type | Frontend State Variable | Req / Opt | Default Value | Validation Rules | Data Type | API / Backend Property | JSON Property | Related Entity | Display Location | Editable? | Printed? |
|:---|:---|:---:|:---|:---:|:---|:---|:---:|:---|:---|:---:|:---|:---:|:---:|
| `PatientRegistration` | Category | Select | `category` | **Req** | `'General'` | Non-empty | String | `category` | `category` | Patient Category | Top context / List | Yes | Yes (Case Paper) |
| `PatientRegistration` | First Name | Text | `firstName` | **Req** | `''` | Min 2 chars | String | `firstName` | `firstName` | Patient | Header / List / Bill | Yes | Yes (All Prints) |
| `PatientRegistration` | Middle Name | Text | `middleName` | Opt | `''` | None | String | `middleName` | `middleName` | Patient | List / History | Yes | Yes |
| `PatientRegistration` | Last Name | Text | `lastName` | Opt | `''` | None | String | `lastName` | `lastName` | Patient | Header / List / Bill | Yes | Yes |
| `PatientRegistration` | Age | Number | `age` | **Req** | `''` | 0 to 125 | Number | `age` | `age` | Patient | Badges / Bill / Sticker | Yes | Yes (Sticker, Bill) |
| `PatientRegistration` | Gender | Select | `gender` | **Req** | `'Male'` | M/F/O | String | `gender` | `gender` | Patient | Badges / Sticker | Yes | Yes |
| `PatientRegistration` | Mobile No | Text | `mobile` | **Req** | `''` | 10 digits | String | `mobile` | `mobile` | Patient | Patient List / Search | Yes | Yes |
| `PatientRegistration` | City / Area | Text | `city` | Opt | `''` | None | String | `city` | `city` | Patient | Registration List | Yes | Yes |
| `PatientRegistration` | Relative Name | Text | `relativeName` | Opt | `''` | None | String | `relativeName` | `relativeName` | Patient | Patient History | Yes | Yes |
| `PatientRegistration` | UHID | Text (RO) | `uhid` | **Auto** | Auto-seq | Computed | String | `uhid` | `uhid` | Patient (PK) | Context Bar / Sticker | No | Yes (Barcode/Text) |
| `DrVisitProcedure` | Date | Date | `entryDate` | **Req** | Today | YYYY-MM-DD | String | `entry_date` | `entry_date` | Inpatient Visit | Visit History Table | Yes | Yes (Inpatient Bill) |
| `DrVisitProcedure` | Entry Type | Select | `entryType` | **Req** | `'Doctor Visit'` | Enum | String | `entry_type` | `entry_type` | DrVisitProcedure | Table Type Badge | Yes | Yes |
| `DrVisitProcedure` | Doctor / Specialist | Select | `doctorName` | **Req** | Default Doc | Active Doctor | String | `doctor_name` | `doctor_name` | Doctor Master | Visit History Table | Yes | Yes |
| `DrVisitProcedure` | Description | Text | `description` | **Req** | Preset round | Non-empty | String | `head_description` | `head_description` | Service Head | Inpatient Bill / Table | Yes | Yes |
| `DrVisitProcedure` | Rate (Rs.) | Number | `rate` | **Req** | `750` | >= 0 | Number | `rate` | `rate` | Charge Master | Inpatient Bill Item | Yes | Yes |
| `DrVisitProcedure` | Quantity | Number | `qty` | **Req** | `1` | >= 1 | Number | `quantity` | `quantity` | Item Qty | Inpatient Bill Item | Yes | Yes |
| `DrVisitProcedure` | Total Amount | Text (RO) | Computed | **Auto** | Rate * Qty | Read-only | Number | `amount` | `amount` | Inpatient Ledger | Table / Ledger Total | No | Yes |
| `DrVisitProcedure` | Clinical Remark | Text | `remark` | Opt | Preset note | None | String | `remark` | `remark` | Clinical Record | Visit History Table | Yes | Optional |
| `IndoorOption` | Patient Select | Select | `patientId` | **Req** | `''` | Valid UHID | String | `patient_id` | `patient_id` | Patient FK | Inpatient Header | Yes | Yes |
| `IndoorOption` | Admission Date | Date | `admissionDate` | **Req** | Today | Valid Date | String | `admission_date` | `admission_date` | Admission | Summary / Bed Board | Yes | Yes |
| `IndoorOption` | Room Type | Select | `roomType` | **Req** | `'General'` | RoomType FK | String | `room_type` | `room_type` | Room Type Master | Summary / Bed Board | Yes | Yes |
| `IndoorOption` | Bed Number | Select | `bedNumber` | **Req** | `''` | Vacant Bed | String | `bed_number` | `bed_number` | Bed Master FK | Bed Board / Bill | Yes | Yes |
| `IndoorOption` | Admitting Doctor | Select | `admittingDoctor` | **Req** | Primary Doc | Doctor FK | String | `admitting_doctor` | `admitting_doctor` | Doctor Master | Inpatient Chart | Yes | Yes |
| `IndoorOption` | Provisional Diag | Text | `provisionalDiagnosis`| Opt | `''` | None | String | `provisional_diagnosis` | `provisional_diagnosis` | Clinical Case | Discharge Card | Yes | Yes |
| `DepositEntry` | Receipt No | Text (RO) | `receiptNo` | **Auto** | Auto-seq | Computed | String | `receipt_no` | `receipt_no` | Deposit (PK) | Receipt View | No | Yes |
| `DepositEntry` | Deposit Amount | Number | `amount` | **Req** | `0` | > 0 | Number | `amount` | `amount` | Financial Ledger | Ledger / Bill | Yes | Yes |
| `DepositEntry` | Payment Mode | Select | `paymentMode` | **Req** | `'Cash'` | Cash/UPI/Card | String | `payment_mode` | `payment_mode` | Payment Ledger | Cash Receipt | Yes | Yes |
| `DepositEntry` | Transaction Ref | Text | `transactionRef` | Opt | `''` | For Digital | String | `transaction_ref` | `transaction_ref` | Bank Record | Cash Receipt | Yes | Yes |
| `InpatientBill` | Bed Days | Number | `bedDays` | **Auto** | Diff dates | >= 1 | Number | `bed_days` | `bed_days` | Inpatient Bill | Final Bill Invoice | No | Yes |
| `InpatientBill` | Gross Amount | Text (RO) | Computed | **Auto** | Sum all heads| Auto | Number | `gross_amount` | `gross_amount` | Inpatient Bill | Final Bill Invoice | No | Yes |
| `InpatientBill` | Total Deposits | Text (RO) | Computed | **Auto** | Sum deposits | Auto | Number | `total_deposits` | `total_deposits` | Deposit Ledger | Final Bill Invoice | No | Yes |
| `InpatientBill` | Net Payable | Text (RO) | Computed | **Auto** | Gross - Dep | Auto | Number | `net_amount` | `net_amount` | Final Settlement | Final Bill Invoice | No | Yes |
| `DoctorMaster` | Doctor Name | Text | `drName` | **Req** | `''` | Non-empty | String | `drName` | `drName` | Doctor (PK) | All Doctor Selects | Yes | Yes (Prescriptions) |
| `DoctorMaster` | Speciality | Text | `speciality` | Opt | `''` | None | String | `speciality` | `speciality` | Doctor Master | Doctor Dropdowns | Yes | Yes |
| `DoctorMaster` | Consultation Fee | Number | `consultationFee` | Opt | `500` | >= 0 | Number | `consultationFee` | `consultationFee`| OPD Billing | OPD Bill Default | Yes | Yes |
| `MedicineMaster` | Brand Name | Text | `brandName` | **Req** | `''` | Non-empty | String | `brandName` | `brandName` | Medicine (PK) | Rx Prescriptions | Yes | Yes (Prescriptions) |
| `MedicineMaster` | Generic Name | Text | `genericName` | Opt | `''` | None | String | `genericName` | `genericName` | Pharmacology | Rx Prescriptions | Yes | Yes |
| `MedicineMaster` | Dosage Form | Select | `dosageForm` | **Req** | `'Tablet'` | Tab/Syp/Inj | String | `dosageForm` | `dosageForm` | Pharmacy | Rx Prescriptions | Yes | Yes |
| `EchoReport` | LVIDd (cm) | Number | `lvidd` | Opt | `4.8` | 2.0 to 7.0 | Number | `measurements.lvidd` | `lvidd` | Echo Study | Echo Report Print | Yes | Yes |
| `EchoReport` | LVIDs (cm) | Number | `lvids` | Opt | `3.2` | 1.0 to 5.0 | Number | `measurements.lvids` | `lvids` | Echo Study | Echo Report Print | Yes | Yes |
| `EchoReport` | Ejection Fraction | Number | `ejectionFraction` | **Req** | `60` | 10 to 85 % | Number | `measurements.ef` | `ef` | Echo Study | Echo Report Print | Yes | Yes |
| `DischargeCard` | Final Diagnosis | Text | `finalDiagnosis` | **Req** | `''` | Non-empty | String | `final_diagnosis` | `final_diagnosis` | Discharge | Discharge Document | Yes | Yes |
| `DischargeCard` | Discharge Condition | Select | `condition` | **Req** | `'Improved'` | Recovered/LAMA | String | `condition_on_discharge`| `condition` | Clinical Audit | Discharge Document | Yes | Yes |

