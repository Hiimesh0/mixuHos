# 10 — IPD & ADT Comparison

## 8. IPD Billing (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `IpBillingController.cs, DischargeBillingController.cs, ProvisionalDischargeController.cs` — Running bed tariff + ward items + OT + deposits + provisional/final discharge bill
- **Mixu (`IMPLEMENTED`):** `InpatientBill.tsx, RoomCharges.tsx, OperationCharges.tsx, DepositEntry.tsx` — Aggregates bed days, deposits, Dr visits, OT charges
- **Missing:** Provisional discharge bill & multi-segment room transfer tariff | **Integration Gap:** Pharmacy dispenses & nursing consumables not auto-billed
- **Recommendation:** Auto-sync IPD pharmacy & room transfers into InpatientBill (Complexity: High, Value: High)

## 33. Admission (`IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `AdmissionController.cs, AdmissionDbContext.cs` — Admit from OPD/ER, assign ward/bed, admission deposit
- **Mixu (`IMPLEMENTED`):** `IndoorRegister.tsx, AdmissionListCreateView` — Create IPD admission + select bed
- **Missing:** Atomic bed lock inside admission transaction | **Integration Gap:** Admission & BedAllocate are separate calls
- **Recommendation:** Make Admission + Bed allocation atomic in backend (Complexity: Low, Value: High)

## 34. Discharge (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `DischargeSummaryController.cs, DischargeBillingController.cs` — Clinical discharge summary + billing clearance + bed release
- **Mixu (`IMPLEMENTED`):** `DischargeCard.tsx, DischargeListCreateView` — Discharge summary + medications + bed release
- **Missing:** Mandatory billing-clearance gate before physical discharge | **Integration Gap:** Discharge doesn't block on unpaid InpatientBill
- **Recommendation:** Add optional billing-clearance check on Discharge (Complexity: Low, Value: High)

## 35. Patient Transfer (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `AdmissionController.cs (Transfer)` — Bed/ward transfer preserving historical bed-stay tariff segments
- **Mixu (`MISSING`):** `—` — No dedicated bed-transfer segment log
- **Missing:** Transfer history table for split-tariff IPD billing | **Integration Gap:** Changing bed overwrites current bed
- **Recommendation:** Add BedTransferLog linked to Admission (Complexity: Medium, Value: High)

## 36. Bed Management (`IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `AdmissionMasterController.cs, AdmissionDbContext.cs` — Ward, room type, bed status (Vacant/Occupied/Reserved/Cleaning)
- **Mixu (`IMPLEMENTED`):** `RoomStatus.tsx, BedMaster.tsx, RoomTypeMaster.tsx, BedAllocateView` — Bed master + live Vacant/Occupied filter
- **Missing:** Cleaning/Maintenance hold status transition | **Integration Gap:** None
- **Recommendation:** Add Under-Maintenance / Cleaning state (Complexity: Low, Value: Medium)
