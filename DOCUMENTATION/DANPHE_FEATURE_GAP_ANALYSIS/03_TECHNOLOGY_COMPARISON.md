# 03 — Technology & Architecture Comparison

| Dimension | Danphe EMR | MixuHos | Recommendation for Mixu |
|---|---|---|---|
| **Frontend** | Angular 7.1.0 (50 modules) | React 19 + TypeScript + Vite | **Keep React 19** (faster, modern, lighter). |
| **Backend** | ASP.NET on .NET 4.6.1 (137 controllers) | Django REST Framework (Python) | **Keep Django**; adopt Danphe's service-layer transaction discipline. |
| **Database** | SQL Server + 45 EF6 `DbContext`s | JSON files default + optional SQLite/PG (`models.py`) | **Promote SQLite/PostgreSQL** from optional to primary for multi-user ACID transactions. |
| **Auth & RBAC** | JWT Bearer + `DanpheRBAC` | `MXU-*` tokens + `HasPagePermission` | **Fix `domain_views.py`** to enforce `HasPagePermission` on all endpoints. |
| **Reporting** | Server-side / Angular print views + Excel | `PrintPreviewModal` + ReportLab PDF + Excel/CSV | **Keep Mixu Print Preview & exports**; add operational report presets. |
| **Deployment** | IIS + SQL Server | Standalone Electron EXE + local Django | **Keep Electron**, add optional LAN/PostgreSQL server mode. |
