# 13. Known Issues & Environment Limitations

1. **Multi-PC Concurrent Hospital LAN Mode Requires PostgreSQL Server:**
   - Local desktop JSON mode (`InterProcessFileLock`) is concurrency-safe on a single machine, not across separate hospital PCs. Multi-PC deployments must run a centralized Django backend configured with `MIXU_DB_ENGINE=postgresql`.
2. **Live PostgreSQL Server Execution Untested:**
   - `migrate_json_to_db` and `transaction.atomic()` rollback were verified on isolated **SQLite** (`MIXU_DB_ENGINE=sqlite`); live PostgreSQL server execution requires a target PostgreSQL instance + `psycopg2-binary`.
3. **Interactive NSIS Setup Wizard & High-DPI Hardware Display Scaling:**
   - Automated headless verification tested `1280×720`, `1440×900`, and `1920×1080`; physical `2560×1440`, Windows `125%`/`150%` DPI scaling, and clicking through the `MixuHospital-Setup.exe` GUI wizard on a clean target Windows machine were not executed interactively in this session.
4. **Code Signing:**
   - Built Windows binaries remain unsigned (`no code signing certificate configured`).
