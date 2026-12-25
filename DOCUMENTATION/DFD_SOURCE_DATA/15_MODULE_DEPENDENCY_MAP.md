# DFD SOURCE DATA: MODULE DEPENDENCY AND CONSUMPTION MAP

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-15`  

---

## 1. PRODUCER-CONSUMER DEPENDENCY MATRIX

| Producer Module (Data Source) | Entity Produced | Direct Consumer Modules | Impact If Producer Fails / Is Empty |
|:---|:---|:---|:---|
| `PatientRegistration` (`patients.json`) | `Patient` (`uhid`, `name`) | `PatientHistory`, `IndoorOption`, `Billing`, `EchoReport`, `InvestigationOrdered` | Entire clinical and billing workflow halted; no transactions can occur without UHID. |
| `DoctorMaster` (`doctors.json`) | `Doctor` (`id`, `drName`, `fee`) | `DrVisitProcedure`, `PatientHistory`, `IndoorOption`, `OtEntry`, `EchoReport` | Doctor dropdowns blank; cannot attribute clinical rounds or admitting physicians. |
| `BedMaster` (`beds.json`) | `Bed` (`bed_number`, `status`) | `IndoorOption`, `IndoorSummaryChart`, `RoomStatus`, `InpatientBill` | Cannot admit patients; cannot assign physical beds; cannot compute bed stay charges. |
| `RoomTypeMaster` (`room_types.json`) | `RoomType` (`daily_rate`) | `BedMaster`, `IndoorOption`, `InpatientBill` | Bed pricing missing; daily rate defaults to 0. |
| `MedicineMaster` (`medicines.json`) | `Medicine` (`brandName`, `dosage`) | `PatientHistory` (Prescriptions), `InpatientBill` | Doctors must type drug formulations manually without formulary autocomplete. |
| `IndoorOption` (`admissions.json`) | `Admission` (`ipd_no`, `status`) | `DrVisitProcedure`, `InpatientBill`, `DepositEntry`, `DischargeCard`, `OtEntry` | Cannot log inpatient visiting rounds, surgeries, or deposits without active admission. |
| `DrVisitProcedure` (`dr_visits_procedures.json`)| `DrVisitProcedure` (`charges`) | `InpatientBill`, `IndoorSummaryChart` | Inpatient invoice omits consultant fees and bedside procedure charges. |
| `DepositEntry` (`deposits.json`) | `Deposit` (`amount`, `receipt_no`)| `InpatientBill`, `InpatientReceipt` | Final invoice cannot deduct paid advances, causing incorrect balance due amounts. |
| `OtEntry` (`ot_entries.json`) | `OtEntry` (`charges`, `surgeon`)| `InpatientBill` | Surgical theater fees missing from final inpatient bill. |
| `OPDChargesMaster` (`opd_charges.json`) | `OPDCharge` (`rate`, `group`) | `Billing`, `OPDChargesProfile` | Cashier must manually calculate and enter line-item prices. |

