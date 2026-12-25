# 08 — Pharmacy & Inventory Comparison

## 20. Pharmacy (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PharmacyController.cs, DispensaryController.cs, PharmacyDbContext.cs` — Dispensary + Main Store, Rx queue, narcotic/generic controls
- **Mixu (`PARTIALLY IMPLEMENTED`):** `MedicineMaster.tsx, PharmacyDispensing.tsx` — Medicine master + basic dispense log
- **Missing:** Multi-dispensary, narcotic register, Rx auto-queue | **Integration Gap:** Disconnected from Rx & Billing
- **Recommendation:** Connect Rx -> PharmacyDispensing -> Billing (Complexity: High, Value: High)

## 21. Pharmacy Sales (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PharmacySalesController.cs, PharmacySalesReturnController.cs` — Counter & IPD pharmacy POS invoicing, sales returns, settlement
- **Mixu (`PARTIALLY IMPLEMENTED`):** `PharmacyDispensing.tsx` — Basic dispense entry
- **Missing:** Pharmacy POS invoice, tax/discount, sales return, credit settlement | **Integration Gap:** No Pharmacy invoice PDF/return
- **Recommendation:** Add Pharmacy POS billing & returns (Complexity: High, Value: High)

## 22. Medicine Inventory (`PARTIALLY IMPLEMENTED` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `PharmacyStockController.cs, PharmacyDbContext.cs` — Real-time batch stock, reorder levels, stock adjustments
- **Mixu (`PARTIALLY IMPLEMENTED`):** `MedicineMaster.tsx, PharmacyDispensing.tsx` — Basic stock field on MedicineMaster
- **Missing:** Batch-level stock ledger, reorder alerts, stock write-off/adjustment | **Integration Gap:** No atomic stock ledger
- **Recommendation:** Build MedicineBatch & StockLedger models (Complexity: High, Value: High)

## 23. Supplier Management (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PHRMSupplierLedgerController.cs, InventoryCompanyController.cs` — Supplier master, GST/PAN, supplier ledger & payables
- **Mixu (`MISSING`):** `—` — No supplier/vendor management
- **Missing:** Supplier master & payable ledger | **Integration Gap:** No procurement module
- **Recommendation:** Create SupplierMaster & /api/suppliers/ (Complexity: Medium, Value: High)

## 24. Purchase Orders (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PharmacyPOController.cs, InventoryController.cs, app/procurement/` — Create, approve, print, and track vendor POs
- **Mixu (`MISSING`):** `—` — No purchase order workflow
- **Missing:** PO creation, approval, partial delivery tracking | **Integration Gap:** No procurement module
- **Recommendation:** Create PurchaseOrder module (Complexity: Medium, Value: High)

## 25. Goods Received Notes (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PharmacyPurchaseController.cs, InventoryGoodReceiptController.cs` — GRN against PO, invoice matching, batch/expiry stock inward
- **Mixu (`MISSING`):** `—` — No GRN inward module
- **Missing:** GRN entry creating batch stock + supplier payable | **Integration Gap:** No stock inward
- **Recommendation:** Create GRN inward endpoint & UI (Complexity: High, Value: High)

## 26. Batch and Expiry Management (`MISSING` | Priority: `P0`)
- **Danphe (`IMPLEMENTED`):** `PharmacyStockController.cs` — Batch number, expiry date, FEFO dispensing, near-expiry alerts
- **Mixu (`MISSING`):** `—` — No multi-batch or FEFO expiry logic
- **Missing:** Per-batch quantity, expiry lock, near-expiry report | **Integration Gap:** Single flat medicine record
- **Recommendation:** Implement MedicineBatch with FEFO (Complexity: High, Value: High)

## 27. Inventory Management (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `InventoryController.cs, InventoryDbContext.cs, app/inventory/` — General non-pharmacy hospital consumables & equipment inventory
- **Mixu (`MISSING`):** `—` — No general store inventory module
- **Missing:** General consumables, CSSD, fixed assets | **Integration Gap:** None
- **Recommendation:** Add General Inventory after Pharmacy Inventory (Complexity: High, Value: Medium)

## 28. Sub-store Management (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `WardSupplyController.cs, DispensaryController.cs, app/wardsupply/` — Department/ward sub-stores requesting stock from main store
- **Mixu (`MISSING`):** `—` — No sub-store entity
- **Missing:** Sub-store stock balances & consumption | **Integration Gap:** None
- **Recommendation:** Add SubStore entity for Pharmacy/Wards (Complexity: High, Value: Medium)

## 29. Stock Transfers (`MISSING` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `DispensaryTransferController.cs, WardSupplyController.cs` — Store-to-substore requisition, dispatch, and receive confirmation
- **Mixu (`MISSING`):** `—` — No stock transfer workflow
- **Missing:** Requisition -> Dispatch -> Receive stock movement | **Integration Gap:** None
- **Recommendation:** Add StockTransfer workflow (Complexity: High, Value: Medium)
