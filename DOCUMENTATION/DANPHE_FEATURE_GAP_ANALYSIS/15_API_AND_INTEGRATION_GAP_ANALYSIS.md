# 15 — API & Integration Gap Analysis

1. **Broken Cross-Department APIs in Mixu:**
   - Doctor Rx -> Pharmacy: No `POST /api/prescriptions/` that feeds `GET /api/pharmacy/dispense-queue/`.
   - Investigation Order -> Billing: `POST /api/investigations/` does not create a pending billable charge item.
   - Pharmacy Dispense -> Inpatient Bill: `POST /api/pharmacy/dispense/` does not roll up into `InpatientBill` for admitted patients.
   - Admission -> Bed Allocation: `/api/admissions/` and `/api/beds/<bed>/allocate/` are separate endpoints instead of one atomic transaction.
2. **New APIs Needed:** `/api/suppliers/`, `/api/purchase-orders/`, `/api/grn/`, `/api/medicine-batches/`, `/api/lab-tests/`, `/api/lab-results/`, `/api/emergency/`, `/api/bed-transfers/`, `/api/prescriptions/`.
