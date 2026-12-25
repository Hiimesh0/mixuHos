# 19 — Prioritized Implementation Roadmap

- **Phase P0 (Immediate — Security & Integrity):**
  1. Lock down `domain_views.py` with `SessionTokenAuthentication` + `HasPagePermission` + Audit logging.
  2. Make Admission + Bed Allocation atomic; enforce delete guards on Patients with active Admissions/Bills.
  3. Implement `MedicineBatch` + FEFO expiry + atomic `StockLedger` deduction.
- **Phase P1 (Core Hospital Workflow Integration):**
  1. Doctor `PrescriptionOrder` -> `PharmacyDispensing` queue -> `Billing` / `InpatientBill`.
  2. Pharmacy Procurement: `Supplier` -> `PurchaseOrder` -> `GoodsReceiptNote` (GRN).
  3. Structured Lab: `LabTestMaster` + `SampleCollection` + `LabResult` (reference ranges + abnormal flags + verification).
  4. IPD `BedTransferHistory` (split-tariff billing) + Nursing Vitals & MAR + Discharge Billing Clearance gate.
  5. Patient 360 unified encounter timeline + server-side search pagination.
- **Phase P2 (New Operational Modules):**
  1. Emergency Department & Triage board.
  2. Waiting-Room TV Queue Display & Doctor Roster/Slot Blocking.
  3. OT Scheduler Calendar & ICD-10 Coding in Medical Records.
