# 17 — Recommended Features for MixuHos

| Priority | Module | Feature / Improvement | Complexity | Value |
|---|---|---|---|---|
| **P0** | IPD Billing | Auto-sync IPD pharmacy & room transfers into InpatientBill | High | High |
| **P0** | Medicine Inventory | Build MedicineBatch & StockLedger models | High | High |
| **P0** | Batch and Expiry Management | Implement MedicineBatch with FEFO | High | High |
| **P0** | Payment Management | Verify deposit/refund balance invariants | Medium | High |
| **P0** | Admission | Make Admission + Bed allocation atomic in backend | Low | High |
| **P0** | Roles and Permissions | CRITICAL P0: Apply SessionTokenAuthentication & HasPagePermission to all domain_views.py | Low | High |
| **P0** | Audit Logs | Add automatic audit logging mixin to GenericRepositoryDetailView | Low | High |
| **P1** | Patient Search | Add server-side pagination + indexed search in SQLite/PG | Medium | High |
| **P1** | Patient History | Build unified Patient 360 encounter timeline | Medium | High |
| **P1** | OPD Billing | Auto-pull pending OPD orders into Billing | Medium | High |
| **P1** | Doctor Clinical Management | Add unified Doctor CPOE order panel | Medium | High |
| **P1** | Prescription Management | Create PrescriptionOrder model linked to PharmacyDispensing | Medium | High |
| **P1** | Investigation Orders | Link InvestigationOrdered to Billing & LabQueue | Medium | High |
| **P1** | Laboratory Management | Build TestMaster + structured LabResult entry & verification | High | High |
| **P1** | Laboratory Sample Collection | Add Sample Collection step in LabQueue | Medium | High |
| **P1** | Nursing Station | Add Vitals & I/O charting in NursingStation | Medium | High |
| **P1** | Medication Administration | Add MAR tab inside NursingStation | Medium | High |
| **P1** | Pharmacy | Connect Rx -> PharmacyDispensing -> Billing | High | High |
| **P1** | Pharmacy Sales | Add Pharmacy POS billing & returns | High | High |
| **P1** | Supplier Management | Create SupplierMaster & /api/suppliers/ | Medium | High |
| **P1** | Purchase Orders | Create PurchaseOrder module | Medium | High |
| **P1** | Goods Received Notes | Create GRN inward endpoint & UI | High | High |
| **P1** | Discharge | Add optional billing-clearance check on Discharge | Low | High |
| **P1** | Patient Transfer | Add BedTransferLog linked to Admission | Medium | High |
| **P1** | User Management | Retain & add self-service password change | Low | High |
| **P1** | Reports and Analytics | Add Lab, Pharmacy, and ADT operational report presets | Medium | High |
| **P2** | Patient Registration | Add duplicate phone/name warning & photo upload | Low | Medium |
| **P2** | Appointment Management | Add doctor slot availability & rescheduling | Medium | High |
| **P2** | Patient Queue Management | Add /token-display full-screen TV view | Low | Medium |
| **P2** | Clinical Notes | Add structured SOAP/Progress note templates | Medium | Medium |
| **P2** | Radiology Management | Add Radiology Worklist & modality templates | Medium | Medium |
| **P2** | Ward Management | Add ward consumable requests | Medium | Medium |
| **P2** | Inventory Management | Add General Inventory after Pharmacy Inventory | High | Medium |
| **P2** | Sub-store Management | Add SubStore entity for Pharmacy/Wards | High | Medium |
| **P2** | Stock Transfers | Add StockTransfer workflow | High | Medium |
| **P2** | Insurance and TPA | Link TPAClaim to InpatientBill | Medium | Medium |
| **P2** | Bed Management | Add Under-Maintenance / Cleaning state | Low | Medium |
| **P2** | Emergency Department | Add Emergency Triage & ER Board | Medium | High |
| **P2** | Triage | Include Triage inside Emergency module | Low | High |
| **P2** | Operation Theatre | Add OT calendar & link OtEntry to InpatientBill | Medium | Medium |
| **P2** | Medical Records | Add ICD-10 diagnosis field to PatientHistory/Discharge | Medium | Medium |
| **P2** | Doctor Roster | Add Doctor Schedule/Roster | Medium | Medium |
| **P2** | Administration & System Configuration | Add automated backup scheduling | Low | Medium |
