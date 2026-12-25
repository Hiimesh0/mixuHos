# 02. Project Architecture Overview

## 1. Frontend Architecture (`frontend/`)
- **Stack:** React 19.2, TypeScript ~6.0, Vite 8.3, `react-router-dom` 7.18 (`HashRouter`), `lucide-react`, `jspdf`, `jspdf-autotable`, `html2canvas`, `jsbarcode`, `@zxing/library`.
- **Entry & Build:** `frontend/index.html` → `frontend/src/main.tsx` (also registers `sw.js` `mixu-hospital-shell-v2`) → `frontend/src/App.tsx`.
- **API Layer (`frontend/src/api/`):** 7 domain service modules:
  - `patientApi.ts`
  - `clinicalApi.ts`
  - `hospitalApi.ts`
  - `echoReportApi.ts`
  - `accountsApi.ts`
  - `masterApi.ts`
  - `authApi.ts`
  - *Architectural Issue:* Each API module maintains its own `API_BASE` / `API_BASE_URL` constant (mostly `'http://127.0.0.1:8000/api'`) and client-side `localStorage` offline fallback instead of one shared API client reading `window.__MIXU_API_URL__`.

## 2. Backend Architecture (`backend/`)
- **Stack:** Python 3.14, Django + Django REST Framework (`REST_FRAMEWORK` configured with `JSONRenderer`/`JSONParser` and `UNAUTHENTICATED_USER: None`), `DATABASES = {}` (flat JSON storage).
- **View Modules (`backend/patients/`):**
  - `views.py` — Health check (`/api/health/`), Patients CRUD & Reports (`/api/patients/...`), Echo Reports, Doctors, Medicines, Report Templates, Charges, Hospital Config, Sticker/Bill PDFs.
  - `domain_views.py` — Masters (`departments`, `room-types`, `beds`, `operation-groups`, `insurance-companies`, `visiting-types`, `short-forms`, `advices`, `contacts`, `prescription-templates`, `opd-categories`, `opd-charges`, `opd-profiles`, `visit-procedure-headers`), Clinical (`visits`, `admissions`, `discharges`, `deposits`, `dr-visits-procedures`, `ot-entries`, `investigations`, `certificates`), Bills list.
  - `accounts_views.py` — Financial dashboard aggregation, ledger transactions, CSV/XLSX/PDF export (`reportlab`, `openpyxl`).
  - `auth_views.py` — Initial Admin Setup, Login, AuthMe, Roles, Users, Demo Requests, Audit Logs.
- **Storage Layer:**
  - `storage.py`, `bill_storage.py`, `doctor_storage.py`, `medicine_storage.py`, `echo_report_storage.py`, `charge_storage.py`, `report_template_storage.py` (custom JSON storage classes with `InterProcessFileLock` and atomic temp-file writes).
  - `base_repository.py` & `repositories.py` (`BaseJSONRepository` subclasses with `DATA_DIR` supporting `MIXU_DATA_DIR`).
  - *Concurrency & Scale Ceiling:* `scalability_benchmark_report.json` shows JSON flat-file storage is fast `<10k` records (`221ms` parse at 10k), acceptable with caching at `50k`, and hits write/parse bottlenecks at `100k–200k` (`5.1s–10.8s` full-file rewrite) requiring PostgreSQL migration.

## 3. Desktop Packaging (`frontend/electron/` & PyInstaller)
- **Electron Main (`frontend/electron/main.cjs`):**
  - Single-instance lock (`app.requestSingleInstanceLock()`).
  - Resolves dynamic ports (`8000` preferred or free ephemeral port), launches `resources/backend/mixu-backend.exe` (PyInstaller 6.22.3 `--onedir --noconsole`), sets `MIXU_DATA_DIR` to `%APPDATA%\Mixu Hospital\data`, verifies `GET /api/health/` (`service === 'mixu-backend'`), and serves `dist/` via internal `127.0.0.1` HTTP server + `/mixu-config.js`.
  - Routes `hiimesh0.github.io/mixuHos` links and `about:blank` print windows internally (`contextIsolation: true`, `nodeIntegration: false`).

## 4. Marketing Website (`marketing-website/` & `frontend/public/marketing/`)
- Separate standalone marketing landing page bundled into `public/marketing/` for GitHub Pages and desktop sidebar logo access, with public Book-a-Demo lead submission (`POST /api/demo-requests/`).
