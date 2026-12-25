# 02 — MixuHos Architecture Review

- **Frontend:** React 19 + TypeScript + Vite (`frontend/src/`), HashRouter with **68 routes**, lazy-loaded page components, `GlobalBottomActionBar`, and `PrintPreviewModal` (intercepting `window.print()`).
- **Desktop Wrapper:** Electron (`frontend/electron/main.cjs`) launching `marketing/index.html` first, auto-spawning bundled `mixu-backend.exe` on a dynamically selected local port, injecting `/mixu-config.js`, and storing hospital data in `%APPDATA%/MixuHospital/data/`.
- **Backend:** Django REST Framework (`backend/patients/`), **100+ API endpoints** (`urls.py`), PBKDF2-SHA256 password hashing + stateful `MXU-*` Bearer tokens (`security.py`), **30 domain repositories** (`repositories.py`) using inter-process file locks (`InterProcessFileLock`) + atomic `os.replace`, and optional SQLite/PostgreSQL ORM (`models.py`, `settings.py`).
