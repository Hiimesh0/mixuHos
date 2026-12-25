# 16 — Security & Data Integrity Gaps

| Finding | Severity | Evidence | Remediation |
|---|---|---|---|
| `GenericRepositoryListCreateView` & `GenericRepositoryDetailView` have no `authentication_classes` or `permission_classes` | **P0 — Critical** | `backend/patients/domain_views.py` + `settings.py` (no global DRF default) | Set `DEFAULT_AUTHENTICATION_CLASSES` + `DEFAULT_PERMISSION_CLASSES` or enforce `SessionTokenAuthentication` + `HasPagePermission` on `GenericRepositoryListCreateView`/`DetailView`. |
| Unscoped `Access-Control-Allow-Origin: *` in CORS middleware | **P1 — High** | `backend/hospital_backend/middleware.py` | Restrict CORS origins in production/LAN deployments. |
| Cross-file JSON writes lack multi-file ACID rollback | **P0 — Critical** | `backend/patients/repositories.py` | Use `transaction.atomic()` via Django ORM (SQLite/PostgreSQL) for Billing, Stock, and ADT. |
| Audit logging not triggered on generic domain CRUD | **P0 — Critical** | `domain_views.py` | Add audit-log hook in `GenericRepositoryListCreateView` / `DetailView` for all POST/PUT/PATCH/DELETE actions. |
