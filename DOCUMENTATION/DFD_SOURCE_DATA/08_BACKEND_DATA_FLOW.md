# DFD SOURCE DATA: BACKEND DATA FLOW & REPOSITORY ARCHITECTURE

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-08`  

---

## 1. BACKEND REQUEST PIPELINE

The Django 5 backend runs on `http://127.0.0.1:8000` and executes a multi-layer request lifecycle:

```
[Inbound HTTP Request]
         │
         ▼
[Security & CORS Middleware (hospital_backend/middleware.py)]
  ├── Checks Origin Header
  ├── Injects Access-Control-Allow-Origin: *
  └── Injects Access-Control-Allow-Private-Network: true
         │
         ▼
[URL Dispatcher (hospital_backend/urls.py -> patients/urls.py)]
  ├── Matches 118 dual trailing-slash endpoint patterns
  └── Resolves view class (e.g. DrVisitProcedureListCreateView)
         │
         ▼
[REST View Layer (domain_views.py / views.py)]
  ├── Validates JSON Body Format (isinstance(data, dict))
  ├── Extracts Query Parameters (search, active, filter kwargs)
  └── Invokes Domain Repository Instance
         │
         ▼
[Repository Layer (repositories.py - BaseJSONRepository[T])]
  ├── Validates Mandatory Attributes & Schema Types
  ├── Enforces Foreign Key Constraints
  ├── Calculates Auto-Increment Sequence IDs
  └── Acquires File Lock
         │
         ▼
[Storage Engine (backend/data/*.json)]
  ├── Writes to Temporary File (NamedTemporaryFile)
  └── Atomic Filesystem Replacement (os.replace)
         │
         ▼
[JSON HTTP Response Serializer]
  ├── Status 200 OK / 201 Created / 400 Bad Request / 404 Not Found
  └── Payload: { "success": true, "count": N, "item": {...} }
```

---

## 2. REPOSITORY PATTERN & ATOMIC PERSISTENCE

### `BaseJSONRepository[T]` Implementation:
Located in `backend/patients/repositories.py`, this generic repository manages all flat-file operations:
1. **Thread-Safe Atomic Writes**:
   ```python
   def _write_file(self, data: List[Dict[str, Any]]) -> None:
       dir_name = os.path.dirname(self.file_path)
       with tempfile.NamedTemporaryFile("w", dir=dir_name, delete=False, encoding="utf-8") as tf:
           json.dump({self.root_prop: data}, tf, indent=2, ensure_ascii=False)
           temp_path = tf.name
       os.replace(temp_path, self.file_path)
   ```
2. **Schema & Foreign Key Validation**:
   - `validate_record(record)` verifies that non-nullable fields are populated.
   - Cross-entity foreign keys (e.g., `admission_id`, `uhid`, `bed_number`, `doctor_id`) are checked against target repository indices before committing writes.
3. **Idempotent ID Generation**:
   - Sequential prefixes: `PAT-` (Patients), `ADM-` (Admissions), `DVP-` (Visits/Procedures), `BED-` (Beds), `RT-` (Room Types), `DEP-` (Deposits), `DIS-` (Discharges), `OT-` (Surgeries), `INV-` (Investigations), `ECHO-` (Echo Reports), `BILL-` (Bills), `RCP-` (Receipts).

---

## 3. VIEWSET & API VIEW HIERARCHY

The backend separates domain controllers into generic and specialized views:
- `GenericRepositoryListCreateView`: Handles `GET` (search, filtering, pagination) and `POST` (create record) for 16 standard entities.
- `GenericRepositoryDetailView`: Handles `GET` by ID, `PUT` (full update), `PATCH` (partial update), and `DELETE` (soft/hard deletion).
- `BedAllocateView` & `BedReleaseView`: Custom specialized views managing atomic bed state transitions.
- `EchoReportFinalizeView`: Locks echocardiography study parameters.
- `PatientStickerPdfView` & `PatientBillPdfView`: Server-side PDF rendering endpoints returning binary `application/pdf`.

