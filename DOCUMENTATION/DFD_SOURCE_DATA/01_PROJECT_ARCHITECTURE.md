# DFD SOURCE DATA: PROJECT ARCHITECTURE & SYSTEM TIERS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-01`  

---

## 1. HIGH-LEVEL SYSTEM TOPOLOGY

Mixu Infosystem is an enterprise-grade Hospital Management System (HMS) and Electronic Medical Record (EMR) application. It is engineered as a decoupled, multi-tier Single Page Application (SPA) with a Python/Django REST API backend and atomic JSON flat-file storage, featuring a dual-mode deployment architecture.

### Tier Diagram Overview:
```
[ User Tier: Reception, OPD Doctor, IPD Surgeon, Nurse, Cashier, Lab Tech, Admin ]
                                  │
                                  ▼
[ Presentation Tier: React 19 + TypeScript + Vite + React Router v7 + CSS Modules ]
                                  │
                                  ▼
[ API Client Gateway Tier: typed api services (patientApi, hospitalApi, etc.) ]
                                  │
          ┌───────────────────────┴───────────────────────┐
          ▼ (HTTP / Intranet)                             ▼ (HTTPS Production)
[ Local Backend Tier: Django 5 DRF ]             [ Edge Mode: Browser LocalStorage ]
          │                                               │
          ▼                                               ▼
[ Repository Engine: BaseJSONRepository ]        [ Seed Files: /mixuHos/data/*.json ]
          │
          ▼
[ Storage Tier: 28 Thread-Safe JSON Stores ]
```

---

## 2. COMPONENT TIERS & TECHNICAL SPECIFICATIONS

### Tier 1: User & Operational Actor Layer
- **Receptionist / Front Desk**: Operates demographic onboarding (`/patient-registration`, `/patient-registration-list`), barcode sticker generation, and general case papers.
- **OPD Consultant**: Operates outpatient consultation chambers, clinical history (`/patient-history`), symptoms, vitals, diagnosis, and prescription authoring.
- **Inpatient Consultant / Surgeon**: Operates visiting rounds and bedside procedure logging (`/dr-visit-procedure`), surgical theater logs (`/ot-entry`), and clinical discharge summaries (`/discharge-card`).
- **Ward Nurse / Inpatient Desk**: Operates inpatient admissions (`/indoor-option`), bed status matrix (`/room-status`, `/bed-master`), and nursing care entries.
- **Billing Cashier / Financial Clerk**: Manages OPD invoices (`/billing`), comprehensive IPD interim/final bills (`/inpatient-bill`), advance deposit collections (`/deposit-entry`), and formal receipts (`/inpatient-receipt`).
- **Cardiology / Diagnostic Operator**: Operates specialized 2D Echocardiography study modules (`/echo-report`) with dimensional measurements and calculation formulas.
- **Hospital Administrator / Medical Director**: Configures master registries (Doctors, Medicines, Bed inventory, Room types, OPD charge heads, Clinical profiles, Report templates, Certificates).

### Tier 2: Presentation Layer (Frontend SPA)
- **Framework & Core**: React 19 (`react: ^19.2.8`, `react-dom: ^19.2.8`).
- **Language**: TypeScript (`typescript: ~6.0.2`) with strict interface definitions.
- **Build & Dev Tool**: Vite 8 (`vite: ^8.3.0`) with Rollup-based chunking.
- **Routing**: React Router DOM v7 (`react-router-dom: ^7.18.4`) utilizing Hash routing (`HashRouter`) for serverless static hosting compatibility.
- **Styling Architecture**: Modular CSS Modules (`*.module.css`) combined with CSS root design tokens (`--primary: #2563eb`, `--primary-hover: #1d4ed8`, `--surface: #ffffff`, `--bg-color: #f8fafc`, `--text-main: #0f172a`, `--border: #e2e8f0`).
- **Component Libraries**: Lucide React (`lucide-react: ^1.52.0`) for vector iconography.
- **Hardware & Print Engines**:
  - Barcode Generation: `jsbarcode` (`^3.12.3`) rendering Code 128 barcodes to canvas/image elements.
  - Camera Scanning: `@zxing/library` (`^0.23.0`) capturing physical card barcodes and QR codes via HTML5 MediaStream.
  - Vector PDF Generation: `jspdf` (`^4.2.1`) and `html2canvas` (`^1.4.1`) generating vector reports and thermal labels.

### Tier 3: API Client & Protocol Switching Layer
Implemented across 5 dedicated TypeScript service modules in `frontend/src/api/`:
1. `patientApi.ts`: Patient registration, demographic search, centralized hospital configuration, OPD bills, and PDF generator wrappers.
2. `hospitalApi.ts`: Inpatient admissions, bed matrix, room types, advance deposits, doctor visiting rounds, bedside procedures, and surgical OT entries.
3. `masterApi.ts`: Master registries for doctors, medicines, diagnostic report templates, clinical departments, and insurance companies.
4. `clinicalApi.ts`: Diagnostic investigation orders, patient visit chronologies, and medical/death/MLC certificates.
5. `echoReportApi.ts`: 2D Echocardiography study measurements, dimensional ratios, ejection fraction calculation, and status locking.

#### Protocol Detector & Mixed Content Prevention
```ts
const API_BASE_URL = (() => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const port = window.location.port;
    if (port === '5173' || port === '4173') return '/api';
    // If hosted on HTTPS (e.g. GitHub Pages) without an explicit API server,
    // return empty string to prevent browser Mixed Active Content blocking
    if (window.location.protocol === 'https:') return '';
    if (host === 'localhost' || host === '127.0.0.1') return 'http://127.0.0.1:8000/api';
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return `http://${host}:8000/api`;
  }
  return 'http://127.0.0.1:8000/api';
})();
```

### Tier 4: Backend REST API Tier (Django 5)
- **Framework**: Django 5.x with Django REST Framework (DRF).
- **Network Pipeline**:
  - CORS & Private Network Access: Custom middleware (`backend/hospital_backend/middleware.py`) injecting `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: *`, and Chrome Private Network Access header `Access-Control-Allow-Private-Network: true`.
  - URL Dispatcher: 118 dual trailing-slash routes registered in `backend/patients/urls.py` and routed via `backend/hospital_backend/urls.py`.
  - View Architecture: Standardized view hierarchy combining explicit viewsets and `GenericRepositoryListCreateView` / `GenericRepositoryDetailView` in `backend/patients/domain_views.py`.

### Tier 5: Repository & Data Persistence Engine
- **Engine**: `BaseJSONRepository[T]` defined in `backend/patients/repositories.py`.
- **Atomic Concurrency Guarantee**:
  - Implements atomic file replacement pattern: Serialized JSON is written to a temporary file via `tempfile.NamedTemporaryFile(dir=..., delete=False)` and replaced onto the destination file using `os.replace()`.
  - Intercepts POSIX/Windows file locking via `portalocker` where available.
  - Performs schema validation, mandatory attribute verification, and foreign key existence checks before committing writes.

### Tier 6: JSON Data Store Tier
- **Location**: `backend/data/*.json` (28 structured JSON files).
- **Public Mirror**: `frontend/public/data/*.json` (25 static seed files deployed with the Vite bundle for client-side offline hydration).
- **Design Philosophy**: Flat-file JSON entities modeled with clean SQL-compatible relational structures (`id`, `patient_id`, `doctor_id`, foreign keys, timestamps, and status enums), designed for drop-in migration to MySQL 8.0 without modifying frontend client code.

---

## 3. SYSTEM COMMUNICATION PATHWAY

```
[User Action on Screen]
          │
          ▼
[React Component Handler (e.g. handleSaveEntry in DrVisitProcedure.tsx)]
          │
          ▼
[Input Validation (Mandatory fields, positive rate, valid date)]
          │
          ▼
[API Client Invocation (e.g. drVisitProcedureApi.createDrVisitProcedure(payload))]
          │
          ▼
[Environment Evaluation (if API_BASE_URL is present)]
   ├── [Mode A: Local Backend (HTTP)]
   │         │
   │         ▼
   │   [HTTP POST http://127.0.0.1:8000/api/dr-visits-procedures/]
   │         │
   │         ▼
   │   [Django CORS & PNA Middleware Verification]
   │         │
   │         ▼
   │   [URL Router -> DrVisitProcedureListCreateView.post()]
   │         │
   │         ▼
   │   [Repository: dr_visit_procedure_repo.create(payload)]
   │         │
   │         ▼
   │   [FK Validation (uhid, admission_id) + Sequence ID Generation (DVP-XXXXXX)]
   │         │
   │         ▼
   │   [Atomic File Write to backend/data/dr_visits_procedures.json]
   │         │
   │         ▼
   │   [HTTP 201 Created JSON Response]
   │
   └── [Mode B: Edge Production (HTTPS GitHub Pages)]
             │
             ▼
       [LocalStorage Key: mixu_dr_visits_procedures]
             │
             ▼
       [Append New Record with Sequence Identifier]
             │
             ▼
       [Resolve Client Promise with Created Entity]
          │
          ▼
[Client State Synchronized (setEntries([...prev, result]))]
          │
          ▼
[Auto-Dismiss Hook Displays Green Success Banner (useAutoDismissNotification)]
          │
          ▼
[DOM Re-rendered with Updated Ledger Totals & Table Rows]
```

