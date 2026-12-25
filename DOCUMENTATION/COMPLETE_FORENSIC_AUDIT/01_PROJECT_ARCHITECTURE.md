# FORENSIC AUDIT REPORT 01: PROJECT ARCHITECTURE & STACK AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Audit Scope**: Complete Frontend, Backend, Concurrency, State Management, and Storage Architecture  
**Audit Classification**: STRICTLY AUDIT ONLY — NO CODE MODIFICATIONS  

---

## 1. Executive Architectural Summary

The Mixu Infosystem Hospital Management System is designed as a hybrid Single Page Application (SPA) paired with a Django REST backend. Its stated operational architecture uses OS-locked JSON flat files in place of an RDBMS (such as MySQL or PostgreSQL) to facilitate rapid local deployment before enterprise database provisioning.

```
+------------------------------------------------------------------------------------+
|                                FRONTEND ARCHITECTURE                               |
| React 19.0.0-rc + TypeScript + Vite 8.3.0 + HashRouter                             |
| Dynamic Component Tree: 46 Modules, App.tsx Route Dispatcher, Global Error Boundary  |
+------------------------------------------+-----------------------------------------+
                                           | HTTP REST (JSON) / Vite Proxy
                                           v
+------------------------------------------------------------------------------------+
|                                 BACKEND ARCHITECTURE                               |
| Django 5.x REST Framework (WSGI / 127.0.0.1:8000)                                  |
| View Layer: views.py & domain_views.py (38 Registered API Endpoints)               |
+------------------------------------------+-----------------------------------------+
                                           | OS-Level Concurrency Locks (portalocker/fcntl)
                                           v
+------------------------------------------------------------------------------------+
|                                PERSISTENCE LAYER                                   |
| backend/data/ (*.json) -> 25 Schema-Compliant Flat Files (389 Living Records)      |
| Browser Fallback: localStorage sync via patientApi / hospitalApi (GitHub Pages mode)|
+------------------------------------------------------------------------------------+
```

---

## 2. Frontend Framework & Structural Audit

### 2.1 Technology Stack Inventory
- **Core Library**: React 19 (`19.0.0-rc-69d4b800-20241021`)
- **Language**: TypeScript (`^5.6.3`)
- **Build Tool / Bundler**: Vite 8.3.0
- **Routing Engine**: `react-router-dom` v6 (`^6.27.0`) utilizing `HashRouter` (mandatory for static GitHub Pages compatibility without server-side rewrite rules).
- **Icons**: `lucide-react` (`^0.453.0`)
- **Document Generation**: `jspdf` (`^2.5.2`) and `html2canvas` (`^1.4.1`)
- **Barcode & Scanner**: `bwip-js` (`^3.5.1`) and `html5-qrcode` (`^2.3.8`)
- **HTML Sanitization**: `dompurify` (`^3.1.7`)

### 2.2 Client-Side Routing & State Management
- **Router Model**: The application wraps `<AppContent />` in `<HashRouter>`. URLs are formatted with hash fragments: `http://localhost:4173/mixuHos/#/patient-registration`.
- **Global Error Handling**: Top-level `ErrorBoundary.tsx` prevents complete white-screen crashes by intercepting uncaught runtime exceptions and rendering an inline diagnostic recovery card.
- **State Architecture**: There is no centralized Redux or Zustand store. State management is decentralized across:
  1. Component-level `useState` and `useMemo` hooks.
  2. Domain-specific API service layers in `frontend/src/api/` (`patientApi.ts`, `hospitalApi.ts`, `masterApi.ts`, `clinicalApi.ts`, `echoReportApi.ts`).
  3. Client-side caching via `localStorage` acting as fallback offline storage when backend APIs are unreachable.

---

## 3. Backend Framework & Storage Architecture

### 3.1 Technology Stack Inventory
- **Core Framework**: Django 5.x with Django REST Framework (DRF).
- **Runtime Environment**: Python 3.12+ WSGI server (`python manage.py runserver 127.0.0.1:8000`).
- **Database Setting**: `DATABASES = {'default': {'ENGINE': 'django.db.backends.sqlite3'}}` (configured as standard Django dummy backend for session/admin dependencies; actual business data does not touch SQLite tables).
- **CORS Configuration**: `django-cors-headers` enabled with `CORS_ALLOW_ALL_ORIGINS = True` to support cross-origin API calls from local Vite previews on port 4173 or 5173.

### 3.2 Flat-File Persistence Engine
Business records are persisted in `backend/data/` across 25 dedicated JSON files:
- Each JSON file contains an envelope object, e.g.:
  ```json
  {
    "entity": "admissions",
    "last_sequence": 18,
    "created_at": "2026-11-13T09:40:56.653138",
    "updated_at": "2026-11-16T16:21:25.000000",
    "admissions": [ ... ]
  }
  ```
- File I/O operations are routed through centralized helper services in `backend/patients/services.py` and `backend/patients/domain_services.py`.
- **Concurrency & File Locking**: File operations utilize file-level locking (`portalocker` on Windows / `fcntl` on POSIX) wrapped in context managers (`with file_lock(path):`) to prevent write collisions during simultaneous requests.

---

## 4. Architectural Vulnerabilities & Risks

1. **Denormalized Foreign Keys**: Medical records (such as admissions, doctor visits, OT entries, and discharge cards) store foreign references as plain strings (e.g. `doctor_name: "Dr. NILESH MAHALE"`) rather than immutable unique identifiers (`doctor_id: "DR-101"`). If a doctor or room type is edited in the Master module, historical records retain old strings, breaking referential integrity.
2. **Dual-Storage Drift**: The frontend implements a static GitHub Pages fallback (`getFallbackStorage` / `saveFallbackStorage`) in `patientApi.ts`. When users operate with the Django backend active, mutations write to backend JSON. If network drops or an API returns 404, writes silently fall back to `localStorage`, creating divergent datasets between the browser and backend files.
3. **Missing Authentication Guard on REST Endpoints**: While `Login.tsx` enforces frontend route redirects based on `localStorage.getItem('mixu_auth_token')`, Django backend endpoints currently use `permission_classes = [AllowAny]`. Any HTTP client can read or modify medical records directly without authentication headers.

