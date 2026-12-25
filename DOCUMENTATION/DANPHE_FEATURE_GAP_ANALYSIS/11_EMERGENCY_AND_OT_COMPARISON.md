# 11 — Emergency, OT & Blood Bank Comparison

## 37. Emergency Department (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `EmergencyController.cs, EmergencyDbContext.cs, app/emergency/` — ER registration, triage, ER beds, ER treatment, discharge/admit
- **Mixu (`MISSING`):** `—` — No dedicated Emergency Department module
- **Missing:** ER quick-register, ER bed board, ER -> IPD conversion | **Integration Gap:** ER patients use standard OPD Registration
- **Recommendation:** Add Emergency Triage & ER Board (Complexity: Medium, Value: High)

## 38. Triage (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `EmergencyController.cs` — Red/Yellow/Green triage scoring & vital priority
- **Mixu (`MISSING`):** `—` — No triage color/acuity scoring
- **Missing:** Triage acuity scoring & priority queue | **Integration Gap:** None
- **Recommendation:** Include Triage inside Emergency module (Complexity: Low, Value: High)

## 39. Operation Theatre (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `OperationTheatreController.cs, OtDbContext.cs, app/ot-module/` — OT booking/scheduling, team, anaesthesia, surgery notes, OT billing
- **Mixu (`PARTIALLY IMPLEMENTED`):** `OtEntry.tsx, OperationCharges.tsx, OtEntryListCreateView` — OT surgery log & OT charges
- **Missing:** OT slot scheduler calendar & checklist | **Integration Gap:** OT charges not auto-synced if entered separately
- **Recommendation:** Add OT calendar & link OtEntry to InpatientBill (Complexity: Medium, Value: Medium)

## 41. Blood Bank (`IMPLEMENTED` | Priority: `P3`)
- **Danphe (`NOT APPLICABLE`):** `Not a primary module in DanpheEMR Angular list` — Handled externally or via Lab
- **Mixu (`IMPLEMENTED`):** `EnterpriseP3Hub.tsx, BloodBankListCreateView, blood_bank.json` — Blood unit inventory, cross-match/issue actions
- **Missing:** Verify UI E2E | **Integration Gap:** None
- **Recommendation:** Retain Mixu Blood Bank module (Complexity: Low, Value: Medium)
