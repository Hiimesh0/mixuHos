# API CHANGES & SPECIFICATIONS REPORT

**Project**: Mixu Infosystem Hospital Management / EMR System  
**Audit Reference**: `DOCUMENTATION/COMPLETE_FORENSIC_AUDIT/`  
**Tracking Document**: `DOCUMENTATION/REMEDIATION/04_API_CHANGES.md`  
**Date**: November 16, 2026  
**Auditor / Engineer**: Principal Software Architect & Full-Stack Developer  

---

## 1. Overview

To resolve critical persistence failures identified in the forensic audit—most notably `ISSUE-P0-001` (Inpatient Bill phantom save) and `ISSUE-P2-001` (volatile master modules)—the Django REST Framework backend was extended with new endpoints and upgraded storage handlers.

All endpoints adhere to REST conventions:
- Atomic, thread-safe, inter-process file operations.
- Explicit HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`).
- Standardized response envelopes with `"success"` boolean, entity data, and descriptive messages.

---

## 2. Inpatient Bill Persistence API (`ISSUE-P0-001`)

### 2.1 Endpoint Specification
- **URL**: `/api/bills/` and `/api/bills`
- **Method**: `POST`
- **View**: `BillsListView.post()` (`backend/patients/views.py`)
- **Storage**: `BillJSONStorage.save_bill()` (`backend/patients/bill_storage.py`)

### 2.2 Request Headers & Payload
```http
POST /api/bills/ HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json
```

```json
{
  "uhid": "UHID-1023",
  "patientId": "UHID-1023",
  "admission_id": "ADM-000001",
  "ipd_no": "IPD2627/1001",
  "patientName": "TestBillPatient",
  "billDate": "2026-11-16",
  "treatingDoctor": "Dr. Nilesh Mahale",
  "doctor": "Dr. Nilesh Mahale",
  "items": [
    {
      "id": "1",
      "name": "Bed Charges - General Ward (3 Days)",
      "quantity": 3,
      "rate": 1000.0,
      "amount": 3000.0
    },
    {
      "id": "2",
      "name": "Consultant Round - Dr. Nilesh Mahale",
      "quantity": 3,
      "rate": 500.0,
      "amount": 1500.0
    }
  ],
  "subtotal": 4500.0,
  "discountPercent": 10.0,
  "discountAmount": 450.0,
  "netAmount": 4050.0,
  "advanceDeposit": 1000.0,
  "partPayment": 500.0,
  "totalReceived": 1500.0,
  "balanceDue": 2550.0,
  "status": "Pending",
  "paymentMode": "Cash",
  "remarks": "Inpatient interim bill"
}
```

### 2.3 Backend Processing Rules
1. **Thread-Safe File Locking**: All operations execute within `with self._lock:` utilizing `InterProcessFileLock`.
2. **Sequential Invoice Generation**: If no `invoiceNo` is provided, `generate_next_invoice_no()` parses existing invoices (`OPD2627/6101` onward) and computes the next increment monotonically.
3. **Admission Deduplication**: If an invoice for the supplied `admission_id` already exists, the record is updated in-place without generating a duplicate invoice or orphan record.
4. **Calculations**: Recalculates and verifies:
   - `subtotal = sum(item.amount)`
   - `discountAmount = (subtotal * discountPercent) / 100`
   - `netAmount = max(0, subtotal - discountAmount)`
   - `totalReceived = advanceDeposit + partPayment`
   - `balanceDue = max(0, netAmount - totalReceived)`
   - `status = "Settled" if balanceDue <= 0 else "Pending"`

### 2.4 Response Payloads

#### Success: HTTP 201 Created
```json
{
  "success": true,
  "message": "Bill OPD2627/6146 saved successfully.",
  "bill": {
    "id": "BILL-1026",
    "invoiceNo": "OPD2627/6146",
    "uhid": "UHID-1023",
    "admission_id": "ADM-000001",
    "ipd_no": "IPD2627/1001",
    "patientName": "TestBillPatient",
    "subtotal": 4500.0,
    "discountAmount": 450.0,
    "netAmount": 4050.0,
    "totalReceived": 1500.0,
    "balanceDue": 2550.0,
    "status": "Pending",
    "createdAt": "2026-11-16T20:11:34.120Z",
    "updatedAt": "2026-11-16T20:11:34.120Z"
  }
}
```

#### Validation Error: HTTP 400 Bad Request
```json
{
  "success": false,
  "error": "Patient UHID or Patient ID is required to generate a bill."
}
```

---

## 3. Master Modules CRUD Endpoints (`ISSUE-P2-001`)

Three new REST resources were implemented in `domain_views.py` and registered in `urls.py`:

### 3.1 OPD Charges Master
- **List & Create**: `GET`, `POST` `/api/opd-charges/`
- **Retrieve, Update, Delete**: `GET`, `PUT`, `DELETE` `/api/opd-charges/<str:pk>/`
- **Envelope Key**: `"charges"` / `"charge"`

```json
// POST /api/opd-charges/ Payload
{
  "code": "OPD-013",
  "name": "Nebulization Therapy",
  "department": "Pulmonology",
  "category": "Procedure",
  "rate": 250.0,
  "dr_fee": 100.0,
  "hospital_fee": 150.0,
  "emergency_rate": 350.0,
  "is_active": true
}
```

### 3.2 OPD Charges Profiles Master
- **List & Create**: `GET`, `POST` `/api/opd-profiles/`
- **Retrieve, Update, Delete**: `GET`, `PUT`, `DELETE` `/api/opd-profiles/<str:pk>/`
- **Envelope Key**: `"profiles"` / `"profile"`

```json
// POST /api/opd-profiles/ Payload
{
  "profile_code": "PROF-006",
  "profile_name": "Comprehensive Diabetic Screen",
  "department": "Biochemistry",
  "total_rate": 1200.0,
  "sub_tests": [
    { "code": "FBS", "name": "Fasting Blood Sugar", "rate": 100.0 },
    { "code": "PP2BS", "name": "Post-Prandial Blood Sugar", "rate": 100.0 },
    { "code": "HBA1C", "name": "HbA1c Glycated Hemoglobin", "rate": 500.0 },
    { "code": "LIPID", "name": "Lipid Profile Panel", "rate": 500.0 }
  ],
  "is_active": true
}
```

### 3.3 Visit & Procedure Headers Master
- **List & Create**: `GET`, `POST` `/api/visit-procedure-headers/`
- **Retrieve, Update, Delete**: `GET`, `PUT`, `DELETE` `/api/visit-procedure-headers/<str:pk>/`
- **Envelope Key**: `"headers"` / `"header"`

```json
// POST /api/visit-procedure-headers/ Payload
{
  "header_code": "VPH-009",
  "header_name": "Specialist Dialysis Round",
  "category": "Critical Care",
  "default_rate": 1200.0,
  "description": "Daily nephrology review during ongoing hemodialysis",
  "is_active": true
}
```

---

## 4. Echo Report Quantitative API Enhancements (`ISSUE-P2-003`)

### 4.1 Endpoints
- `GET /api/echo-reports/`
- `POST /api/echo-reports/`
- `GET /api/echo-reports/<str:pk>/`
- `PUT /api/echo-reports/<str:pk>/`
- `POST /api/echo-reports/<str:pk>/finalize/`

### 4.2 Numeric Parsing Logic
In `EchoReportJSONStorage._parse_numeric(val)`, incoming string representations with unit symbols (such as `"58 %"`, `"28 mmHg"`, `"10 mm"`) are automatically parsed using regex `[-+]?\d*\.?\d+`:
- `"58 %"` -> `58` (integer/float)
- `"28 mmHg"` -> `28`
- `""` or `null` -> `null` (never forced to `0`, preventing skewed clinical statistics).

---

## 5. Frontend API Layer Updates

| File | API Object / Interface | Method Updates |
|:---|:---|:---|
| `frontend/src/api/patientApi.ts` | `patientApi` | Added `createBill(billData: Partial<PatientBillRecord>): Promise<{ success: boolean; bill?: PatientBillRecord; error?: string }>` posting to `/api/bills/` |
| `frontend/src/api/masterApi.ts` | `opdChargeApi` | Added `getAll()`, `getById()`, `create()`, `update()`, `delete()` |
| `frontend/src/api/masterApi.ts` | `opdProfileApi` | Added `getAll()`, `getById()`, `create()`, `update()`, `delete()` |
| `frontend/src/api/masterApi.ts` | `visitProcedureHeaderApi` | Added `getAll()`, `getById()`, `create()`, `update()`, `delete()` |
| `frontend/src/api/echoReportApi.ts` | `EchoReportRecord` | Updated `lvef`, `rvsp`, `septum`, `lvidd`, `pWall`, `lvids` to `number \| string` |

