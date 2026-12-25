# 21 — Required Backend APIs & Data Models

- **Models (`backend/patients/models.py` / repositories):** `MedicineBatch`, `StockLedger`, `Supplier`, `PurchaseOrder`, `GoodsReceiptNote`, `PrescriptionOrder`, `LabTestMaster`, `LabResult`, `BedTransferHistory`, `EmergencyVisit`.
- **APIs (`backend/patients/urls.py`):**
  - `GET/POST /api/suppliers/`, `GET/POST /api/purchase-orders/`, `GET/POST /api/grn/`
  - `GET/POST /api/medicine-batches/`, `GET /api/stock-ledger/`
  - `GET/POST /api/prescriptions/`, `POST /api/prescriptions/<id>/dispense/`
  - `GET/POST /api/lab-tests/`, `POST /api/investigations/<id>/collect-sample/`, `POST /api/investigations/<id>/results/`
  - `POST /api/admissions/<id>/transfer-bed/`
  - `GET/POST /api/emergency-visits/`
