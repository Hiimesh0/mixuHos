# Mixu Hospital Management System — Implementation Master Plan

**Reference System:** Danphe EMR (`https://github.com/opensource-emr/hospital-management-emr`)  
**Target System:** Mixu Hospital Management System (`C:\Users\kanth\Desktop\Project_1`)  
**Architecture Preserved:** React 19 + TypeScript + Vite + Electron + Django + DRF + JSON/ORM Storage + `MixuTokenAuthentication` + `MixuDefaultPermission`.

---

## Phased Execution Strategy

### Phase 1 — Existing System Repair & Integrity Hardening
- Verify all existing endpoints (`health`, `auth`, `patients`, `appointments`, `admissions`, `beds`, `deposits`, `dr-visits-procedures`, `echo-reports`, `investigations`, `pharmacy/dispense`, `discharges`, `billing`, `accounts`, `audit-logs`, `system/health-summary`).
- **Repair 1A (Patient Deletion Referential Integrity):** Prevent deleting a patient who has active admissions, unpaid bills, or clinical records unless explicitly archived/cascaded safely.
- **Repair 1B (Atomic Admission + Bed Allocation):** Ensure `AdmissionListCreateView.post` atomically allocates the selected bed (rolling back admission if bed is already occupied or invalid), and `DischargeListCreateView.post` validates billing clearance (configurable) before releasing the bed.
- **Repair 1C (EchoReport & PharmacyDispense Validation & Stock Integrity):** Inspect and fix `EchoReport` / `PharmacyDispense` validation mismatches, ensure `PharmacyDispense` prevents negative stock, and enforce idempotency/duplicate-request guards.
- **Repair 1D (Audit Logging Coverage):** Add automatic audit logging on `GenericRepositoryListCreateView` / `GenericRepositoryDetailView` mutations (`POST`, `PUT`, `PATCH`, `DELETE`).

### Phase 2 — Complete Clinical & Operational Workflows
- **2A. Doctor -> Pharmacy:** `PrescriptionOrder` model/repo/API + `PharmacyDispensing` queue + partial dispensing, unavailable medicine status, cancellation, and dispensing history.
- **2B. Doctor -> Laboratory:** `LabTestMaster` (with analyte components & reference ranges) + Sample Collection + `LabResult` entry, verification, abnormal flags, and report print preview.
- **2C. Pharmacy & Inventory:** `SupplierMaster`, `PurchaseOrder`, `GoodsReceiptNote (GRN)`, `MedicineBatch` (batch/expiry/purchase & selling price), `StockLedger` (atomic FEFO deduction, adjustments, purchase/sales returns, low-stock & expired alerts).
- **2D. Pharmacy -> Accounts:** Idempotent revenue/expense posting with transaction references.
- **2E. IPD & Discharge:** Ward/bed transfer history (`BedTransferHistory`) for split-tariff running bills, IPD pharmacy & investigation charge aggregation into `InpatientBill`, and configurable discharge clearance rules.

### Phase 3 — New Hospital Modules
- **3A. Emergency Department:** ER registration (including anonymous/unknown patient), Triage (Red/Yellow/Green), ER observations/orders, Transfer to IPD / Referral / Discharge.
- **3B. Radiology:** Modality expansion (X-Ray, Ultrasound, CT, MRI) with orders, scheduling, reporting, attachments, and patient imaging history.
- **3C. OT Management:** OT scheduling calendar, surgeon/staff assignment, pre-op checklist, op/post-op notes, OT consumables, procedure charges.
- **3D. Medical Records (MRD):** Longitudinal Patient 360 record (allergies, diagnoses/ICD-10, Rx, lab, radiology, procedures, admissions, discharge summaries).
- **3E. Insurance & TPA:** Policy details, pre-authorization, claim preparation, submission tracking, approval/rejection, outstanding claim reports.
- **3F. Sub-store Management:** Department-wise stock, stock requests, stock transfers, issue/receipt, stock reconciliation, movement history.

### Phase 4 — Advanced Modules (Evaluated After Core Stability)
- HR/Attendance/Payroll/Doctor Roster, Notifications, Advanced Reporting — evaluated on feasibility, security, and business value before implementation.
