# 14 — Database Schema Gap Analysis

| Entity | Danphe EMR (`DbContext` / Table) | MixuHos (`models.py` / JSON) | Gap & Recommendation |
|---|---|---|---|
| **Patient** | `PatientModel` (`PAT_Patient`) | `HospitalPatientRecord` / `patients.json` | Add duplicate-check index & photo/document link. |
| **Appointment / Visit** | `VisitModel` (`PAT_PatientVisits`) | `HospitalAppointmentRecord` / `appointments.json` | Link Visit/Encounter ID across Rx, Orders, and Billing. |
| **Prescription** | `PHRMPrescription` + `PHRMPrescriptionItem` | `prescription_templates.json` only | **Missing:** `PrescriptionOrder` + items linked to Pharmacy queue. |
| **Lab Test & Result** | `LabTestModel`, `LabRequisition`, `LabTestComponentResult` | `investigations.json` | **Missing:** `LabTestMaster`, `LabTestComponent`, `LabSample`, `LabResult`. |
| **Medicine Batch & Stock** | `PHRMItemMaster`, `PHRMStock`, `PHRMStockTransaction` | `medicines.json`, `pharmacy_dispenses.json` | **Missing (P0):** `MedicineBatch` (`batch_no`, `expiry_date`, `qty_available`) & `StockLedger`. |
| **Supplier / PO / GRN** | `PHRMSupplier`, `PHRMPurchaseOrder`, `PHRMGoodsReceipt` | None | **Missing (P1):** Add `Supplier`, `PurchaseOrder`, `GoodsReceiptNote`. |
| **Bed Transfer** | `AdmissionModel` + `PatientBedInfo` | `admissions.json` (single bed) | **Missing (P1):** `BedTransferHistory` for split-tariff IPD billing. |
| **Transactions / ACID** | SQL Server `DbContext.Database.BeginTransaction()` | JSON `InterProcessFileLock` (per-file) | **Risk:** Multi-file operations (Admission + Bed, Dispense + Stock + Bill) lack cross-file rollback in JSON mode; migrate core workflows to Django ORM SQLite/PostgreSQL `transaction.atomic()`. |
