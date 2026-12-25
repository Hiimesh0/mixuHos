# Mixu Hospital — Remaining Blockers, Limitations & Untested Items (`v1.0.5`)

1. **Interactive Chrome DevTools MCP (`DevToolsActivePort ENOENT`):**
   - The DevTools MCP browser subagent could not attach on this host (`DevToolsActivePort ENOENT`), **mitigated and replaced** by running the full 9-step Selenium headless Chrome E2E suite against compiled `frontend/dist` + packaged `mixu-backend.exe` (`SEVERE_CONSOLE_ERRORS: 0`, `ALL_SELENIUM_E2E_UI_CHECKS_PASSED`).
2. **Interactive NSIS Installer GUI Wizard Click-Through (`Untested`):**
   - Automated verification launched the unpacked Electron binary (`release/win-unpacked/Mixu Hospital.exe`) with isolated `--user-data-dir`, confirming clean data init and bundled backend `/api/health/` readiness (`ELECTRON_WIN_UNPACKED_LAUNCH_OK`). Walking through the interactive NSIS setup wizard GUI (`MixuHospital-Setup.exe`, `184,669,396` bytes) on a clean target Windows machine was not executed interactively in this headless session.
3. **Code Signing:**
   - Executables (`Mixu Hospital.exe`, `mixu-backend.exe`, `MixuHospital-Setup.exe`) remain unsigned (`no code signing certificate configured`). Sign with an EV/OV certificate before commercial hospital distribution.
4. **Live PostgreSQL Server Migration Test:**
   - `migrate_json_to_db` was verified end-to-end against an isolated **SQLite** database (`MIXU_DB_ENGINE=sqlite`); PostgreSQL configuration (`MIXU_DB_ENGINE=postgresql`) uses the exact same Django ORM models and `update_or_create` transaction logic but requires a live PostgreSQL server (plus `psycopg2-binary`) to test in target cloud/server environments.
