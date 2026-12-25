# 22 — Testing & Acceptance Criteria

- **Security:** Every endpoint in `domain_views.py` returns `401` when unauthenticated and `403` when user role lacks permission.
- **OPD/Pharmacy:** Dispensing 5 units from Batch A (qty 3) + Batch B (qty 10) deducts FEFO cleanly; expired batches are rejected (`400`).
- **IPD/ADT:** Admitting a patient marks the bed `Occupied` atomically; transferring bed closes segment 1 and opens segment 2; `InpatientBill` sums both room-rate segments accurately.
- **Lab:** Ordering a CBC creates a sample-pending record -> sample collected -> analyte result outside normal range flags `High`/`Low` -> pathologist verification unlocks print.
