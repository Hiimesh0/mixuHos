# 04 — Complete 50-Module Feature Comparison

| # | Module | Danphe Status | Mixu Status | Priority | Missing / Key Gap |
|---:|---|---|---|---|---|
| 1 | **Dashboard** | IMPLEMENTED | **IMPLEMENTED** | P3 | Multi-department live KPI drilldowns |
| 2 | **Patient Registration** | IMPLEMENTED | **IMPLEMENTED** | P2 | Patient photo upload, duplicate merge |
| 3 | **Patient Search** | IMPLEMENTED | **IMPLEMENTED** | P1 | Server-side pagination for 100k+ scale |
| 4 | **Patient History** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Unified cross-module timeline (Rx + Lab + IPD + Bills in one view) |
| 5 | **Appointment Management** | IMPLEMENTED | **IMPLEMENTED** | P2 | Doctor leave/slot blocking & calendar view |
| 6 | **Patient Queue Management** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | Public waiting-room TV token screen + audio call |
| 7 | **OPD Billing** | IMPLEMENTED | **IMPLEMENTED** | P1 | Provisional credit billing & credit-note bill return |
| 8 | **IPD Billing** | IMPLEMENTED | **IMPLEMENTED** | P0 | Provisional discharge bill & multi-segment room transfer tariff |
| 9 | **Doctor Clinical Management** | IMPLEMENTED | **IMPLEMENTED** | P1 | CPOE unified order basket (Lab + Rad + Rx) |
| 10 | **Clinical Notes** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | Structured SOAP notes & dynamic clinical form builder |
| 11 | **Prescription Management** | IMPLEMENTED | **DISCONNECTED** | P1 | Structured Rx items do not auto-enqueue in PharmacyDispensing |
| 12 | **Investigation Orders** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Separate Lab vs Imaging routing & billing auto-trigger |
| 13 | **Laboratory Management** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Structured analyte result entry, abnormal high/low flags, pathologist sign-off |
| 14 | **Laboratory Sample Collection** | IMPLEMENTED | **MISSING** | P1 | Sample barcode generation, collection timestamp, sample rejection |
| 15 | **Radiology Management** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | Modality worklist (X-Ray/CT/MRI/USG), DICOM PACS link, radiologist sign-off |
| 16 | **Echo Reports** | IMPLEMENTED | **IMPLEMENTED** | P3 | None (Mixu is specialized here) |
| 17 | **Nursing Station** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Vital signs charting, intake/output, handover summary |
| 18 | **Ward Management** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | Ward-level stock/consumable supply tracking |
| 19 | **Medication Administration** | IMPLEMENTED | **MISSING** | P1 | Scheduled dose administration log (given/missed/held) by nurse |
| 20 | **Pharmacy** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Multi-dispensary, narcotic register, Rx auto-queue |
| 21 | **Pharmacy Sales** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Pharmacy POS invoice, tax/discount, sales return, credit settlement |
| 22 | **Medicine Inventory** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P0 | Batch-level stock ledger, reorder alerts, stock write-off/adjustment |
| 23 | **Supplier Management** | IMPLEMENTED | **MISSING** | P1 | Supplier master & payable ledger |
| 24 | **Purchase Orders** | IMPLEMENTED | **MISSING** | P1 | PO creation, approval, partial delivery tracking |
| 25 | **Goods Received Notes** | IMPLEMENTED | **MISSING** | P1 | GRN entry creating batch stock + supplier payable |
| 26 | **Batch and Expiry Management** | IMPLEMENTED | **MISSING** | P0 | Per-batch quantity, expiry lock, near-expiry report |
| 27 | **Inventory Management** | IMPLEMENTED | **MISSING** | P2 | General consumables, CSSD, fixed assets |
| 28 | **Sub-store Management** | IMPLEMENTED | **MISSING** | P2 | Sub-store stock balances & consumption |
| 29 | **Stock Transfers** | IMPLEMENTED | **MISSING** | P2 | Requisition -> Dispatch -> Receive stock movement |
| 30 | **Accounts** | IMPLEMENTED | **IMPLEMENTED** | P3 | Double-entry Chart of Accounts / Tally voucher sync |
| 31 | **Payment Management** | IMPLEMENTED | **IMPLEMENTED** | P0 | Multi-mode split payment in a single receipt |
| 32 | **Insurance and TPA** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | Pre-auth attachment & automatic claim deduction on InpatientBill |
| 33 | **Admission** | IMPLEMENTED | **IMPLEMENTED** | P0 | Atomic bed lock inside admission transaction |
| 34 | **Discharge** | IMPLEMENTED | **IMPLEMENTED** | P1 | Mandatory billing-clearance gate before physical discharge |
| 35 | **Patient Transfer** | IMPLEMENTED | **MISSING** | P1 | Transfer history table for split-tariff IPD billing |
| 36 | **Bed Management** | IMPLEMENTED | **IMPLEMENTED** | P2 | Cleaning/Maintenance hold status transition |
| 37 | **Emergency Department** | IMPLEMENTED | **MISSING** | P2 | ER quick-register, ER bed board, ER -> IPD conversion |
| 38 | **Triage** | IMPLEMENTED | **MISSING** | P2 | Triage acuity scoring & priority queue |
| 39 | **Operation Theatre** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | OT slot scheduler calendar & checklist |
| 40 | **Medical Records** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P2 | ICD-10 diagnosis coding & Birth Register |
| 41 | **Blood Bank** | NOT APPLICABLE | **IMPLEMENTED** | P3 | Verify UI E2E |
| 42 | **HR and Staff Management** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P3 | Non-login HR staff directory & document/license expiry |
| 43 | **Staff Attendance** | PARTIALLY IMPLEMENTED | **MISSING** | P4 | Shift/attendance log |
| 44 | **Payroll** | PARTIALLY IMPLEMENTED | **MISSING** | P4 | Salary, deductions, payslips |
| 45 | **Doctor Roster** | IMPLEMENTED | **MISSING** | P2 | Weekly doctor duty schedule |
| 46 | **User Management** | IMPLEMENTED | **IMPLEMENTED** | P1 | Self-service password reset |
| 47 | **Roles and Permissions** | IMPLEMENTED | **IMPLEMENTED** | P0 | Enforce HasPagePermission on domain_views.py endpoints! |
| 48 | **Audit Logs** | IMPLEMENTED | **IMPLEMENTED** | P0 | Log all domain_views.py mutations |
| 49 | **Reports and Analytics** | IMPLEMENTED | **PARTIALLY IMPLEMENTED** | P1 | Department-wise OPD/IPD/Lab/Pharmacy operational reports |
| 50 | **Administration & System Configuration** | IMPLEMENTED | **IMPLEMENTED** | P2 | Scheduled auto-backup & SQLite/PG migration UI |
