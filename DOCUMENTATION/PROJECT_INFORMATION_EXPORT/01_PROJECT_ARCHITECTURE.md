# 01. Project Architecture

## 1. Folder Structure
- `backend/`: Django + Django REST Framework backend.
  - `hospital_backend/`: `settings.py`, `urls.py`, `wsgi.py`, `asgi.py`, `middleware.py`.
  - `patients/`: Domain modules (`views.py`, `domain_views.py`, `auth_views.py`, `accounts_views.py`, `security.py`, `models.py`, `urls.py`, `serializers.py`, `repositories.py`, `base_repository.py`, `file_lock.py`, `storage.py`, `bill_storage.py`, `doctor_storage.py`, `medicine_storage.py`, `report_template_storage.py`, `echo_report_storage.py`, `charge_storage.py`, `bill_pdf.py`, `sticker_pdf.py`, `hospital_config.py`, `tests.py`, `management/commands/migrate_json_to_db.py`).
  - `data/`: Local runtime JSON storage directory (default when `MIXU_DATA_DIR` is unset).
  - `mixu-backend.spec` / `dist_backend/mixu-backend/mixu-backend.exe`: PyInstaller desktop backend bundle.
- `frontend/`: React 19 + TypeScript + Vite (`vite v8.3.0`) + Electron (`electron@45.8.2` + `electron-builder@26.18.0`).
  - `src/App.tsx`: `HashRouter`, `NAVIGATION_TREE`, `<ProtectedRoute>`, sidebar shell.
  - `src/api/`: Centralized `apiConfig.ts`, `authApi.ts`, `patientApi.ts`, `masterApi.ts`, `hospitalApi.ts`, `clinicalApi.ts`, `echoReportApi.ts`, `accountsApi.ts`, `workflowApi.ts`.
  - `src/components/`: 56+ modular page & shared UI folders (`PatientRegistration`, `Billing`, `Enterprise`, `Accounts`, `DoctorMaster`, `MedicineMaster`, `EchoReport`, `common/GlobalBottomActionBar`, etc.).
  - `src/utils/`: Client PDF/print engines (`patientBillGenerator.ts`, `patientStickerGenerator.ts`, `echoReportPrintGenerator.ts`, `universalPrintGenerator.ts`, `universalReportEngine.ts`, `patientReportsHelper.ts`, `doctorUtils.ts`).
  - `electron/main.cjs`: Desktop launcher, single-instance lock, port selection, persistent `%APPDATA%` initialization, `mixu-backend.exe` lifecycle, static `dist/` HTTP server with dynamic `/mixu-config.js`.
  - `build-resources/default-config/`: Clean fresh-install config JSON seeds (`roles.json`, `branches.json`, `beds.json`, `departments.json`, `medicines.json`, etc.).
- `marketing-website/`: Independent React marketing site (`npm run build` outputs static bundle; linked externally).
- `DOCUMENTATION/`: Audit (`ENTERPRISE_SYSTEM_AUDIT/`), tracker (`IMPLEMENTATION_TRACKER/`), quality (`QUALITY_REPAIR/`), and export (`PROJECT_INFORMATION_EXPORT/`).

## 2. Stack & Runtime Architecture
- **Frontend:** React + TypeScript + `react-router-dom` (`HashRouter`), CSS Modules (`*.module.css`) + global design tokens in `frontend/src/index.css`. No Redux/React Query; pages manage local React state (`useState`, `useEffect`, `useCallback`) backed by direct `fetch` calls.
- **API Communication:** `apiConfig.ts` resolves `window.__MIXU_API_URL__` → `VITE_API_URL` → `http://127.0.0.1:8000/api` (or `''` on `github.io`/`vercel.app`). `installGlobalApiInterceptor()` rewrites `127.0.0.1:8000/api` to `window.__MIXU_API_URL__` and attaches `Authorization: Bearer <token>`.
- **Authentication & RBAC:** Stateful bearer tokens (`MXU-<uuid>`) stored in `MIXU_DATA_DIR/sessions.json` (`security.py`: `MixuTokenAuthentication` + `MixuDefaultPermission`). Per-install secret key persisted in `MIXU_DATA_DIR/.secret_key`.
- **Storage:** Dual-capable:
  1. Default desktop mode: JSON files under `MIXU_DATA_DIR` protected by `InterProcessFileLock` (`msvcrt`/`fcntl` + `threading.RLock`) + atomic temp-file `os.replace`.
  2. Optional SQL mode: `MIXU_DB_ENGINE=sqlite|postgresql` using indexed Django ORM models (`models.py`) + `migrate_json_to_db`.
- **Printing & PDF:** Backend ReportLab (`bill_pdf.py`, `sticker_pdf.py`) + frontend `jsPDF`/`html2canvas` (`patientBillGenerator.ts`, `patientStickerGenerator.ts`, `echoReportPrintGenerator.ts`) + browser `window.print()`.
- **Desktop Startup (`electron/main.cjs`):** `app.requestSingleInstanceLock()` → `ensureBackendRunning()` initializes `%APPDATA%\...\data\` once (`.mixu_initialized`), selects free loopback port (`8000` preferred), spawns `mixu-backend.exe` with `MIXU_DATA_DIR`, polls `/api/health/`, starts local HTTP static server for `dist/` + dynamic `/mixu-config.js`, opens `BrowserWindow` (`contextIsolation: true`, `nodeIntegration: false`).
