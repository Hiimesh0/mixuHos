# 13. Application Security Audit

## Critical Security Findings

| ID | Vulnerability / Risk | Location | Observed Evidence | Severity | Remediation |
|---|---|---|---|---|---|
| **VUL-01** | **Missing Authentication & Authorization on All Clinical, Financial, and Admin APIs** | `settings.py`, `views.py`, `domain_views.py`, `accounts_views.py`, `auth_views.py` | `SEC-01..07` returned `HTTP 200`; `SEC-08` created `super_admin` via unauthenticated `POST /api/users/` (`HTTP 201`) | **Critical (P0)** | Implement DRF `MixuTokenAuthentication` backed by `sessions.json` / DB + `HasPagePermission` permission checks on every endpoint |
| **VUL-02** | **Stateless Non-Validated Session Tokens & Spoofable `/api/auth/me/`** | `auth_views.py` (`AuthLoginView`, `AuthMeView`) | `MXU-{uuid}` token is generated on login but never persisted or verified; `AuthMeView` looks up `?username=` directly or defaults to `users[0]` | **Critical (P0)** | Store issued tokens with expiry & `is_revoked`; validate `Authorization: Bearer MXU-...`; invalidate on logout, password reset, and deactivation |
| **VUL-03** | **Client-Side Demo Credential Backdoor & Offline Auth Bypass** | `frontend/src/api/authApi.ts` (L146), `Login.tsx` (L88) | Falls back to client-side `admin`/`pass123` if backend fetch throws | **Critical (P0)** | Remove client-side credential fallback in production builds; fail closed when backend is unreachable |
| **VUL-04** | **Frontend Route & Sidebar Permissions Ignored** | `frontend/src/App.tsx` | All 49 routes and sidebar links render whenever `localStorage` `isAuthenticated` is true; no `<ProtectedRoute>` check | **High (P1)** | Filter sidebar groups + enforce `<ProtectedRoute pageId=...>` using `authApi.hasPermission()` |
| **VUL-05** | **Hardcoded Django `SECRET_KEY` & Wildcard `ALLOWED_HOSTS`** | `backend/hospital_backend/settings.py` (L6, L8) | `SECRET_KEY = "hospital-emr-json-backend-secret-key..."`, `ALLOWED_HOSTS = ["*"]` | **High (P1)** | Generate per-install `SECRET_KEY` in `MIXU_DATA_DIR/.secret_key` (or env var); restrict `ALLOWED_HOSTS` to `127.0.0.1`, `localhost` in desktop mode |
| **VUL-06** | **Hardcoded `"admin"` Actor in Audit Logs** | `auth_views.py` (`RolesListView`, `RoleDetailView`, `UsersListView`, `DemoRequestActionView`) | Logs `log_audit_event("admin", "admin", "super_admin", ...)` instead of actual caller identity | **Medium (P2)** | Extract actor identity from `request.user` |
| **VUL-07** | **IDOR & Patient-Scope Filtering Absent** | `views.py`, `domain_views.py` | Any role with patient read permission can query any UHID (`UHID-10xx`) directly via URL | **Medium (P2)** | Scope department/doctor queues where applicable and enforce page/operation RBAC |

## Positive Security Controls Observed
- Passwords hashed with **PBKDF2-HMAC-SHA256** (`100,000` iterations + random per-user salt, `hmac.compare_digest`), never returned in `/api/users/` responses (`password_hash` stripped).
- Production Django `DEBUG` now defaults to `False` (`os.environ.get("DJANGO_DEBUG", "False")`).
- Electron renderer sets `contextIsolation: true`, `nodeIntegration: false`, routes `hiimesh0.github.io/mixuHos` & `about:blank` internally, and enforces `SingleInstanceLock`.
- Healthcare compliance note: Mixu Hospital should **not** claim HIPAA, NABH, or GDPR certification until VUL-01..05, encrypted data-at-rest, automated encrypted backups, and PostgreSQL audit-trail immutability are completed.
