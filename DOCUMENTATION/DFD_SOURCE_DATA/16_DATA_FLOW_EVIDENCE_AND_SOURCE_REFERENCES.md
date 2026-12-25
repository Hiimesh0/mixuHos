# DFD SOURCE DATA: CODE EVIDENCE AND SOURCE REFERENCES

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-16`  

---

## 1. CODE CITATIONS & FORENSIC EVIDENCE

Every data flow, API endpoint, and persistence operation documented in this knowledge base is backed by concrete source code evidence in the repository:

### 1. Dual-Environment Protocol Switcher
- **File:** `frontend/src/api/hospitalApi.ts` (Lines 7-25) & `frontend/src/api/masterApi.ts` (Lines 74-88)
- **Evidence:** Checks `window.location.protocol === 'https:'`. Returns empty string `""` on GitHub Pages to prevent Mixed Content security blocks, while returning `http://127.0.0.1:8000/api` on local development.

### 2. Client-Side Seed & LocalStorage Fallback
- **File:** `frontend/src/api/hospitalApi.ts` (Lines 180-210)
- **Evidence:** `getLocal<T>(key, seedUrl, rootProp)` checks `localStorage.getItem("mixu_" + key)`. On cache miss, fetches `/mixuHos/data/<seedUrl>`, populates `localStorage`, and returns the parsed array.

### 3. Normalizer & Data Transformation
- **File:** `frontend/src/api/hospitalApi.ts` (Lines 655-685)
- **Evidence:** `normalizeDrVisitProcedure(e)` normalizes legacy keys (`charges` -> `amount`, `procedure_title` -> `head_description`, `visit_date` -> `entry_date`), ensuring zero undefined fields across client components.

### 4. Full In-Place CRUD & State Synchronization
- **File:** `frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx` (Lines 10-250)
- **Evidence:** Implements `handleEditEntry` (populates form and sets `editingEntryId`), `handleSaveEntry` (switches between create and update API calls), and `handleDeleteEntry` (prompts `window.confirm` and calls `deleteDrVisitProcedure`).

### 5. Atomic JSON Replacement Pattern
- **File:** `backend/patients/repositories.py` (Lines 40-75)
- **Evidence:** `BaseJSONRepository._write_file()` writes data to `tempfile.NamedTemporaryFile` in the same directory, flushes, and executes `os.replace(temp_path, self.file_path)` to ensure thread-safe atomic writes.

### 6. Atomic Bed Allocation & Release Endpoints
- **File:** `backend/patients/domain_views.py` (Lines 130-175) & `backend/patients/urls.py` (Lines 35-40)
- **Evidence:** `BedAllocateView` and `BedReleaseView` execute atomic bed state updates on `POST /api/beds/<bed_number>/allocate/` and `/release/`.

### 7. Hardware Webcam Barcode Scanning
- **File:** `frontend/src/components/BarcodeCameraModal/BarcodeCameraModal.tsx`
- **Evidence:** Initializes `@zxing/library` `BrowserMultiFormatReader`, streams `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })`, decodes barcodes, and auto-fills patient forms.

### 8. Vector PDF Document Generators
- **Files:** `frontend/src/utils/patientStickerGenerator.ts`, `frontend/src/utils/echoReportPrintGenerator.ts`
- **Evidence:** Utilizes `jsPDF` (`new jsPDF('p', 'mm', 'a4')`) and `JsBarcode` to generate in-memory binary vector PDFs with direct download prompts.

