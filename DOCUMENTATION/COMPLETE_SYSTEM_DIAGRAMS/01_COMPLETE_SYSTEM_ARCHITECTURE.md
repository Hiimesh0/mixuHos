# MIXU INFOSYSTEM — COMPLETE SYSTEM ARCHITECTURE DIAGRAM

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `SYS-ARCH-01`  
**Status:** Complete Forensic System Specification  

---

## 1. EXECUTIVE ARCHITECTURE SUMMARY

Mixu Infosystem is an integrated, dual-mode Hospital Management System (HMS) and Electronic Medical Record (EMR) application. It is architected to operate seamlessly in two distinct deployment environments:
1. **Local Full-Stack Mode**: React SPA frontend running on Vite (`http://localhost:5173` or `http://localhost:4173`) backed by a Django 5 REST Framework server (`http://127.0.0.1:8000`) persisting domain entities into atomic, thread-safe JSON repositories.
2. **Production Static / Edge Mode**: Deployed on GitHub Pages over HTTPS (`https://hiimesh0.github.io/mixuHos/`), executing client-side state persistence via `localStorage` seeded from static `/mixuHos/data/*.json` bundles with zero Mixed Content restrictions.

```mermaid
flowchart TB
    subgraph USERS["1. USER ACTORS & ROLES"]
        direction TB
        U_REC["Receptionist / Front Desk"]
        U_OPD["OPD Consultant / Doctor"]
        U_IPD["IPD Inpatient Doctor / Surgeon"]
        U_BILL["Billing & Cashier Executive"]
        U_NURSE["Ward Nurse / Ward Master"]
        U_LAB["Lab Technician / Echo Operator"]
        U_ADMIN["Hospital Administrator / Medical Supt."]
    end

    subgraph CLIENT["2. FRONTEND PRESENTATION LAYER (React 19 + TypeScript + Vite)"]
        direction TB
        subgraph ROUTING["Application Shell & Router"]
            SHELL["App Shell (Sidebar, Header, Alert Container)"]
            ROUTER["React Router v7 (HashRouter / BrowserRouter)"]
        end

        subgraph MODULES["53 Registered Route Components"]
            M_REG["Patient Registration (/patient-registration)"]
            M_HIST["Patient History (/patient-history)"]
            M_LIST["Patient List (/patient-registration-list)"]
            M_BILL["OPD & IPD Billing (/billing, /inpatient-bill)"]
            M_DVP["Dr Visit & Procedure (/dr-visit-procedure)"]
            M_INDOOR["Indoor Option & Summary (/indoor-option, /indoor-summary)"]
            M_BED["Bed & Room Master (/bed-master, /room-type-master)"]
            M_MASTERS["Master Data (Doctor, Medicine, OPD, Headers)"]
            M_CLIN["Clinical (Echo Report, Investigations, Certs)"]
        end

        subgraph UTILS["Client-Side Engines"]
            U_PRINT["Print Generator (JSPDF + HTML2Canvas)"]
            U_BARCODE["Barcode Engine (JsBarcode + ZXing)"]
            U_AUTO["Auto-Dismiss & Keyboard Navigation Hooks"]
        end
    end

    subgraph API_TIER["3. API CLIENT & HYBRID RESOLUTION LAYER"]
        direction TB
        HOSP_API["hospitalApi.ts (Admissions, Beds, Deposits, Dr Visits, OT)"]
        PAT_API["patientApi.ts (Patients, Billing, Charges, Config)"]
        MAST_API["masterApi.ts (Doctors, Medicines, Report Templates)"]
        CLIN_API["clinicalApi.ts (Investigations, Certificates, Visits)"]
        ECHO_API["echoReportApi.ts (Echo Cardiology Reports)"]
        
        DETECTOR{"Protocol & Environment Detector"}
    end

    subgraph OFFLINE_TIER["4. CLIENT PERSISTENCE (GitHub Pages Mode)"]
        direction TB
        LS_CACHE[("Browser LocalStorage (mixu_* keys)")]
        SEED_JSON[("Static Seed Files (/mixuHos/data/*.json)")]
    end

    subgraph BACKEND["5. DJANGO REST BACKEND (Port 8000)"]
        direction TB
        subgraph DJ_CORE["Django Core HTTP Pipeline"]
            MIDDLEWARE["CORS Middleware + Private Network Access (PNA)"]
            DISPATCH["URL Dispatcher (118 Endpoints in patients/urls.py)"]
        end

        subgraph VIEWS["REST View Layer"]
            V_PAT["PatientListCreateView / DetailView"]
            V_ADM["AdmissionListCreateView / DetailView"]
            V_DVP["DrVisitProcedureListCreateView / DetailView"]
            V_BED["BedAllocateView / ReleaseView / BedListCreateView"]
            V_BILL["BillsListView / PatientBillView"]
            V_ECHO["EchoReportListCreateView / FinalizeView"]
            V_GENERIC["GenericRepositoryListCreateView / DetailView"]
        end

        subgraph REPO["Repository Engine (Atomic Transactions)"]
            BASE_REPO["BaseJSONRepository (Generic CRUD, Filter, Search, FK Validate)"]
            LOCK["FileLock & Atomic Tempfile Replacement"]
        end
    end

    subgraph STORAGE["6. SERVER JSON STORAGE (backend/data/)"]
        direction TB
        J_PAT[("patients.json")]
        J_ADM[("admissions.json")]
        J_DVP[("dr_visits_procedures.json")]
        J_BEDS[("beds.json & room_types.json")]
        J_BILLS[("bills.json & deposits.json")]
        J_MAST[("doctors.json & medicines.json")]
        J_CLIN[("investigations.json & certificates.json")]
        J_ECHO[("echo_reports.json")]
    end

    %% User Interactions
    USERS --> SHELL
    SHELL --> ROUTER
    ROUTER --> MODULES
    MODULES --> UTILS

    %% Module to API
    M_REG & M_HIST & M_LIST --> PAT_API
    M_DVP & M_INDOOR & M_BED --> HOSP_API
    M_MASTERS --> MAST_API
    M_CLIN --> CLIN_API & ECHO_API
    M_BILL --> PAT_API & HOSP_API

    %% API Routing
    PAT_API & HOSP_API & MAST_API & CLIN_API & ECHO_API --> DETECTOR

    %% Mode A: Local Django
    DETECTOR -- "Localhost / Intranet IP (HTTP)" --> MIDDLEWARE
    MIDDLEWARE --> DISPATCH
    DISPATCH --> VIEWS
    VIEWS --> REPO
    REPO --> LOCK
    LOCK --> STORAGE

    %% Mode B: Production GitHub Pages
    DETECTOR -- "HTTPS Production (GitHub Pages)" --> LS_CACHE
    LS_CACHE -. "Hydrate on Cache Miss" .-> SEED_JSON

    %% Return Data Flow
    STORAGE -. "Read Entity JSON" .-> REPO
    REPO -. "Serialized Data" .-> VIEWS
    VIEWS -. "JSON HTTP 200/201" .-> API_TIER
    LS_CACHE -. "JSON Record Resolution" .-> API_TIER
    API_TIER -. "Normalized Model Objects" .-> MODULES
    MODULES -. "React State Render" .-> USERS
```

---

## 2. DETAILED TIER-BY-TIER ARCHITECTURE

### Tier 1: User Roles and System Access
The system defines 7 functional operational personas who interact with dedicated modules:
- **Receptionist / Front Desk Executive**: Operates `PatientRegistration` (`/patient-registration`), `PatientRegistrationList` (`/patient-registration-list`), and generates Patient Stickers (`patientStickerGenerator.ts`).
- **OPD Consultant Physician**: Operates `PatientHistory` (`/patient-history`), `DoctorMaster` (`/doctor-master`), and reviews past clinical records.
- **IPD Consultant / Visiting Specialist**: Operates `DrVisitProcedure` (`/dr-visit-procedure`), `IndoorOption` (`/indoor-option`), and `OtEntry` (`/ot-entry`).
- **Billing Cashier / Financial Desk**: Manages OPD billing (`/billing`), IPD interim bills (`/inpatient-bill`), `DepositEntry` (`/deposit-entry`), and `InpatientReceipt` (`/inpatient-receipt`).
- **Inpatient Ward Nurse**: Administers bed allocation (`/bed-master`), transfers, discharges (`/discharge-card`), and bedside nursing entries.
- **Cardiology / Sonography Operator**: Operates `EchoReport` (`/echo-report`) with 2D Echo measurements and finalize workflows.
- **Medical Superintendent / Admin**: Configures `DepartmentMaster`, `RoomTypeMaster`, `OPDChargesMaster`, and `InsuranceCompanyMaster`.

### Tier 2: Frontend Client Architecture
- **Framework**: React 19 (`react: ^19.2.8`, `react-dom: ^19.2.8`).
- **Routing**: React Router DOM (`react-router-dom: ^7.18.4`) with client-side hash and history routing.
- **Styling**: Modular CSS Modules (`*.module.css`) with standard CSS variables (`--primary`, `--primary-hover`, `--surface`, `--text-main`, `--border`).
- **Icons**: Lucide React (`lucide-react: ^1.52.0`).
- **Client Document Printing**: Client-side document engines using `jspdf` (`^4.2.1`), `html2canvas` (`^1.4.1`), and dynamic CSS print overlays.
- **Hardware Integration**: HTML5 Barcode/QR Camera Scanner using `@zxing/library` (`^0.23.0`) and barcode rendering via `jsbarcode` (`^3.12.3`).

### Tier 3: API Client & Resilient Dual-Environment Gateway
Each functional domain has a dedicated, type-safe API module:
1. [`patientApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/patientApi.ts): Patient demographic CRUD, sticker/bill PDF generators, central hospital config, and OPD bills.
2. [`hospitalApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/hospitalApi.ts): Inpatient lifecycle (admissions, discharges, bed allocate/release, deposits, doctor visits, bedside procedures, OT surgeries).
3. [`masterApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/masterApi.ts): Master registries (doctors, medicines, report templates, departments, insurance).
4. [`clinicalApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/clinicalApi.ts): Clinical orders (investigations, medical/death/MLC certificates, OPD visits).
5. [`echoReportApi.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/api/echoReportApi.ts): 2D Echocardiography study measurements and calculation engine.

#### Dynamic Protocol Switching Logic
```ts
const API_BASE_URL = (() => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const port = window.location.port;
    if (port === '5173' || port === '4173') return '/api';
    if (window.location.protocol === 'https:') return ''; // GitHub Pages Offline Mode
    if (host === 'localhost' || host === '127.0.0.1') return 'http://127.0.0.1:8000/api';
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return `http://${host}:8000/api`;
  }
  return 'http://127.0.0.1:8000/api';
})();
```

### Tier 4: Django 5 REST Backend & Repository Engine
- **Framework**: Django 5.x with Django REST Framework (DRF).
- **CORS & PNA Middleware**: Intercepts requests, adding `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: *`, and Chrome Private Network Access header `Access-Control-Allow-Private-Network: true`.
- **URL Dispatcher**: 118 registered endpoints in `backend/patients/urls.py` with automatic trailing slash normalization.
- **Repository Architecture**: Implemented in [`backend/patients/repositories.py`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/repositories.py) via `BaseJSONRepository[T]`.
  - **Thread-safe File Locking**: Uses `portalocker` or cross-platform temporary file atomic replacement (`tempfile.NamedTemporaryFile` + `os.replace`).
  - **Validation & FK Checking**: Enforces mandatory fields, ID formats, and referential integrity before committing records.

### Tier 5: JSON Persistence Layer
All 28 persistent entities are stored as clean, human-readable JSON files in `backend/data/` (and mirrored in `frontend/public/data/` for static web hosting):
- `patients.json` (58 patient records)
- `admissions.json` (25 inpatient admissions)
- `dr_visits_procedures.json` (22 clinical visit/procedure entries)
- `beds.json` (24 hospital beds across general, semi-private, deluxe wards)
- `room_types.json` (5 room categories)
- `bills.json` (26 billing records)
- `deposits.json` (18 inpatient cash/UPI deposits)
- `discharges.json` (23 completed inpatient discharge summaries)
- `doctors.json` (12 consultant and reference doctors)
- `medicines.json` (35 pharmacy items)
- `investigations.json` (41 lab & imaging orders)
- `certificates.json` (31 medical, death, and MLC certificates)
- `echo_reports.json` (12 specialized echocardiography reports)
- `ot_entries.json` (12 surgical operation theater records)

---

## 3. FULL COMMUNICATION PATHWAY DIAGRAM

The following sequence illustrates the complete bidirectional path from user action to JSON persistence and UI feedback:

```mermaid
sequenceDiagram
    autonumber
    actor User as Hospital Staff
    participant UI as React UI Component
    participant Hook as Auto-Dismiss Hook
    participant API as API Client Service
    participant Detect as Protocol Switcher
    participant Local as Browser LocalStorage
    participant Seed as Public Static JSON
    participant Backend as Django REST Server
    participant Repo as BaseJSONRepository
    participant File as JSON File on Disk

    User->>UI: Fills form & clicks "Save / Submit"
    UI->>UI: Validates mandatory fields & types
    alt Validation Fails
        UI->>Hook: setNotification({type: 'warning', message: 'Field missing'})
        Hook-->>User: Displays auto-dismiss alert
    else Validation Succeeds
        UI->>API: Calls apiMethod(payload)
        API->>Detect: Checks window.location.protocol & host
        
        alt Mode A: Local Backend Reachable
            Detect->>Backend: HTTP POST /api/{entity}/ (JSON Payload)
            Backend->>Backend: Middleware verifies CORS & PNA
            Backend->>Repo: repo.create(validated_data)
            Repo->>Repo: Validates FK & computes Sequence ID
            Repo->>File: Atomic write (NamedTempFile + os.replace)
            File-->>Repo: Write confirmed
            Repo-->>Backend: Created Record Dictionary
            Backend-->>API: HTTP 201 Created {success: true, item: {...}}
            API->>Local: Updates local cache (mixu_{entity})
            API-->>UI: Returns normalized record
        else Mode B: HTTPS Production (GitHub Pages)
            Detect->>Local: Reads mixu_{entity} from LocalStorage
            alt LocalStorage Cache Miss
                Local->>Seed: fetch('/mixuHos/data/{entity}.json')
                Seed-->>Local: Seed Records Array
            end
            Local->>Local: Appends new record with sequence ID
            Local-->>API: Returns created entity
            API-->>UI: Resolves Promise with created record
        end

        UI->>UI: Updates local React state & calculates totals
        UI->>Hook: setNotification({type: 'success', message: 'Saved successfully'})
        Hook-->>User: Displays green success banner & updates table
    end
```

---

## 4. COMPONENT STATUS & AVAILABILITY MATRIX

| Layer | Component / Service | Implementation Status | Data Source / Backing File |
|:---|:---|:---:|:---|
| **Frontend** | Patient Registration (`/patient-registration`) | **ACTIVE** | `patientApi.ts` / `patients.json` |
| **Frontend** | Patient Registration List (`/patient-registration-list`) | **ACTIVE** | `patientApi.ts` / `patients.json` |
| **Frontend** | Patient Clinical History (`/patient-history`) | **ACTIVE** | `clinicalApi.ts` / `patient_visits.json` |
| **Frontend** | Dr Visit & Procedure (`/dr-visit-procedure`) | **ACTIVE (CRUD)** | `hospitalApi.ts` / `dr_visits_procedures.json` |
| **Frontend** | Indoor Option (`/indoor-option`) | **ACTIVE** | `hospitalApi.ts` / `admissions.json`, `beds.json` |
| **Frontend** | Indoor Summary Chart (`/indoor-summary`) | **ACTIVE** | `hospitalApi.ts` / `admissions.json` |
| **Frontend** | Bed Master (`/bed-master`) | **ACTIVE** | `hospitalApi.ts` / `beds.json`, `room_types.json` |
| **Frontend** | Room Type Master (`/room-type-master`) | **ACTIVE** | `hospitalApi.ts` / `room_types.json` |
| **Frontend** | Inpatient Bill (`/inpatient-bill`) | **ACTIVE** | `hospitalApi.ts` / `bills.json`, `admissions.json` |
| **Frontend** | Deposit Entry (`/deposit-entry`) | **ACTIVE** | `hospitalApi.ts` / `deposits.json` |
| **Frontend** | Inpatient Receipt (`/inpatient-receipt`) | **ACTIVE** | `hospitalApi.ts` / `deposits.json` |
| **Frontend** | Discharge Card (`/discharge-card`) | **ACTIVE** | `hospitalApi.ts` / `discharges.json` |
| **Frontend** | Echo Cardiology Report (`/echo-report`) | **ACTIVE** | `echoReportApi.ts` / `echo_reports.json` |
| **Frontend** | Doctor Master (`/doctor-master`) | **ACTIVE** | `masterApi.ts` / `doctors.json` |
| **Frontend** | Medicine Master (`/medicine-master`) | **ACTIVE** | `masterApi.ts` / `medicines.json` |
| **Frontend** | Report Template Master (`/report-template`) | **ACTIVE** | `masterApi.ts` / `report_templates.json` |
| **Frontend** | Investigation Ordered (`/investigation-ordered`) | **ACTIVE** | `clinicalApi.ts` / `investigations.json` |
| **Frontend** | Operation Theater Entry (`/ot-entry`) | **ACTIVE** | `hospitalApi.ts` / `ot_entries.json` |
| **Frontend** | Certificates (Medical, Death, MLC) | **ACTIVE** | `clinicalApi.ts` / `certificates.json` |
| **Backend** | Django REST Server (Port 8000) | **ACTIVE** | `backend/patients/domain_views.py` |
| **Backend** | Atomic File Repository Engine | **ACTIVE** | `backend/patients/repositories.py` |
| **Storage** | 28 Entity JSON Storage | **ACTIVE** | `backend/data/*.json` |
| **Database** | Relational MySQL / PostgreSQL | **PLANNED** | Scheduled for post-JSON testing phase |

