# End-to-End Workflow Test Results (Workflows A–F)

| Test ID | Workflow | Description | Result | Detail |
|---|---|---|---|---|
| WF-A1 | OPD | 30 fictional patients registered with unique UHIDs | **PASS** | count=30 |
| WF-D0 | Inventory | 45 medicines, 5 suppliers, PO, GRN & purchase return | **PASS** | meds=45, grn=GRN-000001 |
| WF-A2 | OPD | 18 appointments created across Completed/Pending/Cancelled/Rescheduled/No-Show | **PASS** | count=18 |
| WF-D1 | Pharmacy | Dispensing: full, partial, duplicate guard, expired block, insufficient block, return | **PASS** | dup=201, exp=400, low=400 |
| WF-C1 | Laboratory | 10 lab orders across Ordered/Sample Collected/Processing/Verified/Reviewed/Cancelled | **PASS** | count=10 |
| WF-E1 | Emergency | 4 ER visits + ER-to-IPD conversion onto ICU-01 | **PASS** | IPD-2026-0001 |
| WF-B1 | IPD | 8 IPD admissions (+1 ER->IPD), duplicate bed guard, OT WHO checklist, deposit, running bill & discharge bed release | **PASS** | admissions=8 |
| WF-F1 | Finance | 6 OPD bills, refund approval, cashier closing, TPA settlement & accounts summary | **PASS** | gross_revenue=None |
