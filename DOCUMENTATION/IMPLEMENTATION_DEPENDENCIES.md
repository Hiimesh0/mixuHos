# Mixu Hospital Management System — Implementation Dependencies

```mermaid
flowchart TD
    P1["Phase 1: System Repair<br/>(Delete Guards, Atomic Admit/Bed, Stock/Echo Fixes, Audit Trail)"]
    P1 --> P2C["Phase 2C: MedicineBatch + FEFO + StockLedger"]
    P1 --> P2B["Phase 2B: LabTestMaster + Sample Collection + Results"]
    P1 --> P2E["Phase 2E: BedTransferHistory + IPD Bill Rollup + Clearance Gate"]
    P2C --> P2A["Phase 2A: Doctor PrescriptionOrder -> Pharmacy Queue"]
    P2A --> P2D["Phase 2D: Idempotent Pharmacy -> Accounts Posting"]
    P2C --> P3F["Phase 3F: Sub-store & Department Stock Transfers"]
    P2A & P2B & P2E --> P3A["Phase 3A: Emergency & Triage"]
    P2B --> P3B["Phase 3B: Radiology (X-Ray, USG, CT, MRI)"]
    P2E --> P3C["Phase 3C: OT Scheduling & Checklists"]
    P2A & P2B & P3B & P2E --> P3D["Phase 3D: Medical Records (Patient 360)"]
    P2E --> P3E["Phase 3E: Insurance & TPA Settlement Integration"]
```

## Critical Dependency Rules
1. **No Phase 2 module starts** until Phase 1 repairs pass all backend, build, and API tests.
2. **Doctor -> Pharmacy (`2A`)** depends on **`MedicineBatch` / `StockLedger` (`2C`)** so dispensing deducts real batch stock atomically.
3. **Pharmacy -> Accounts (`2D`)** depends on **Dispensing (`2A`)** with unique `transaction_ref` / idempotency keys.
4. **Medical Records (`3D`)** aggregates outputs from Prescriptions (`2A`), Lab (`2B`), Radiology (`3B`), and IPD/Discharge (`2E`).
