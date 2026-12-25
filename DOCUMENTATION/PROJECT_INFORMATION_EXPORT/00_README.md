# Mixu Hospital Management System — Project Information Export

This directory contains a complete, source-verified technical and operational extraction of the existing **Mixu Hospital Management System** (`frontend@1.0.5`, Django REST backend, Electron Windows desktop wrapper, and standalone marketing site).

## Recommended Reading Order

| Order | File | Purpose |
|---:|---|---|
| 0 | `00_README.md` | Index and reading order for all architecture and workflow exports |
| 1 | `01_PROJECT_ARCHITECTURE.md` | Full folder layout, React/Vite/Django/Electron stack, startup, auth, PDF, and storage architecture |
| 2 | `02_COMPLETE_PAGE_ROUTE_INVENTORY.md` | All 66 React routes, 58 sidebar navigation entries, redirects, and orphan/utility routes |
| 3 | `03_ROLE_PERMISSION_INVENTORY.md` | All 10 system roles, landing pages, operation matrix, and backend `MixuDefaultPermission` rules |
| 4 | `04_LOGIN_AND_REDIRECTION_FLOW.md` | First-time setup, login, token storage, role landing redirection, direct URL guard, and logout |
| 5 | `05_PAGE_BUTTON_AND_ACTION_MAPPING.md` | Verified interactive buttons, forms, modals, and event handlers across all page components |
| 6 | `06_COMPLETE_BACKEND_API_MAPPING.md` | All 103 unique Django REST API endpoints, auth/RBAC rules, views, and frontend callers |
| 7 | `07_DATABASE_AND_DATA_RELATIONSHIPS.md` | All JSON collections, ORM models (`models.py`), primary keys, foreign references, and gaps |
| 8 | `08_DEPARTMENT_WORKFLOW_MAPPING.md` | End-to-end department workflows marked `VERIFIED`, `PARTIAL`, or `MISSING` |
| 9 | `09_CROSS_DEPARTMENT_DATA_FLOW.md` | How patient, clinical, pharmacy, lab, IPD, and billing records flow between departments |
| 10 | `10_DASHBOARD_AND_REPORT_DATA_SOURCES.md` | Every dashboard KPI, financial metric, PDF/CSV export, and exact backend computation |
| 11 | `11_ACTUAL_SYSTEM_FLOW_DIAGRAMS.md` | 16 Mermaid flowcharts & ER diagrams reflecting actual implemented architecture |
| 12 | `12_MISSING_AND_UNVERIFIED_INFORMATION.md` | Exhaustive inventory of missing features, disconnected workflows, and future recommendations |
