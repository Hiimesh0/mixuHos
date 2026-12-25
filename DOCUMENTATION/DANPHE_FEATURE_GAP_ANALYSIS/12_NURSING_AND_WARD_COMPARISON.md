# 12 — Nursing & Ward Comparison

## 17. Nursing Station (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `NursingController.cs, WardSupplyDbContext.cs, app/nursing/` — Ward patient list, vitals, MAR, nursing notes, handover
- **Mixu (`PARTIALLY IMPLEMENTED`):** `NursingStation.tsx, NursingTaskListCreateView` — Task checklist per admitted patient
- **Missing:** Vital signs charting, intake/output, handover summary | **Integration Gap:** Not linked to InpatientBill consumables
- **Recommendation:** Add Vitals & I/O charting in NursingStation (Complexity: Medium, Value: High)

## 18. Ward Management (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `AdmissionController.cs, WardSupplyController.cs, app/adt/` — Ward master, bed occupancy, ward inventory supply
- **Mixu (`PARTIALLY IMPLEMENTED`):** `RoomStatus.tsx, BedMaster.tsx, RoomTypeMaster.tsx` — Visual Vacant/Occupied bed board + tariffs
- **Missing:** Ward-level stock/consumable supply tracking | **Integration Gap:** No ward stock requisition
- **Recommendation:** Add ward consumable requests (Complexity: Medium, Value: Medium)

## 19. Medication Administration (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `NursingController.cs, ClinicalDbContext.cs` — MAR schedule tracking ordered vs administered doses
- **Mixu (`MISSING`):** `—` — No dedicated MAR schedule
- **Missing:** Scheduled dose administration log (given/missed/held) by nurse | **Integration Gap:** No link from Rx to Nursing
- **Recommendation:** Add MAR tab inside NursingStation (Complexity: Medium, Value: High)
