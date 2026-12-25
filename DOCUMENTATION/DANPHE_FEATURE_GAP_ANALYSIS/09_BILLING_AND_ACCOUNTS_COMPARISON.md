# 09 — Billing, Accounts & Insurance Comparison

## 7. OPD Billing (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `BillingController.cs, BillingDbContext.cs, app/billing/` — Provisional/final OPD invoice, credit, settlement, return
- **Mixu (`IMPLEMENTED`):** `Billing.tsx, BillPreview.tsx, PatientBillView, bill_pdf.py` — OPD service charges, discount, payment mode, PDF/Print Preview
- **Missing:** Provisional credit billing & credit-note bill return | **Integration Gap:** OPD charges not auto-pulled from Lab/Pharmacy orders
- **Recommendation:** Auto-pull pending OPD orders into Billing (Complexity: Medium, Value: High)

## 8. IPD Billing (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `IpBillingController.cs, DischargeBillingController.cs, ProvisionalDischargeController.cs` — Running bed tariff + ward items + OT + deposits + provisional/final discharge bill
- **Mixu (`IMPLEMENTED`):** `InpatientBill.tsx, RoomCharges.tsx, OperationCharges.tsx, DepositEntry.tsx` — Aggregates bed days, deposits, Dr visits, OT charges
- **Missing:** Provisional discharge bill & multi-segment room transfer tariff | **Integration Gap:** Pharmacy dispenses & nursing consumables not auto-billed
- **Recommendation:** Auto-sync IPD pharmacy & room transfers into InpatientBill (Complexity: High, Value: High)

## 30. Accounts (`IMPLEMENTED` | Priority: `P3`)
- **Danphe (`IMPLEMENTED`):** `AccountingController.cs, AccountingDbContext.cs, app/accounting/` — Double-entry chart of accounts, vouchers, ledger mapping, P&L
- **Mixu (`IMPLEMENTED`):** `AccountsDashboard.tsx, FinancialOverview.tsx, AccountsSummaryView` — Cash/Card/UPI summary, ledger, expenses, PDF/Excel/CSV export
- **Missing:** Double-entry Chart of Accounts / Tally voucher sync | **Integration Gap:** None
- **Recommendation:** Retain Mixu Accounts; optionally add Ledger/Voucher export (Complexity: Medium, Value: Medium)

## 31. Payment Management (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `BillingDepositController.cs, BillSettlementController.cs` — Deposits, part-payments, multi-mode split payments, refunds
- **Mixu (`IMPLEMENTED`):** `DepositEntry.tsx, PartPayment.tsx, FinanceOperations.tsx` — Deposits, part-payments, refund request approval, cashier closings
- **Missing:** Multi-mode split payment in a single receipt | **Integration Gap:** Refunds need strict bill balance lock
- **Recommendation:** Verify deposit/refund balance invariants (Complexity: Medium, Value: High)

## 32. Insurance and TPA (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `GovInsuranceController.cs, MedicareController.cs, ClaimManagementController.cs` — Policy/member tracking, pre-auth, claim submission, settlement
- **Mixu (`PARTIALLY IMPLEMENTED`):** `InsuranceCompanyMaster.tsx, EnterpriseP3Hub.tsx, TPAClaimListCreateView` — Insurance master + TPA claims CRUD
- **Missing:** Pre-auth attachment & automatic claim deduction on InpatientBill | **Integration Gap:** TPA claims not linked to InpatientBill settlement
- **Recommendation:** Link TPAClaim to InpatientBill (Complexity: Medium, Value: Medium)
