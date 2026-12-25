# 06. Role-Based Access Control (RBAC) & Granular Permission Audit

## 1. Current RBAC Design (`backend/patients/auth_views.py` & `frontend/src/api/authApi.ts`)

Mixu Hospital **already contains an impressive UI & data schema** for granular RBAC:
- Roles (`roles.json`) store a 7-operation matrix per page ID: `{ access, view, create, edit, delete, print, export }`.
- Passwords (`users.json`) use PBKDF2-HMAC-SHA256 (`100,000` iterations, unique `salt$hash`, constant-time `hmac.compare_digest`).
- Login logs security events (`LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGIN_BLOCKED`) into `audit_logs.json`.

## 2. Critical Enforcement Failures Discovered (White-Box Audit)

| # | Audit Check | Expected | Actual (Code & Executed Test) | Severity |
|---|---|---|---|---|
| 1 | Authentication required on protected APIs | `HTTP 401` without Bearer token | `settings.py` sets `"UNAUTHENTICATED_USER": None` with NO auth/perm classes; all 7 tested sensitive endpoints returned `HTTP 200` (`SEC-01..07`) | **P0 Critical** |
| 2 | Backend permission enforcement (`view`/`create`/`edit`/`delete`/`export`) | Reject unauthorized role actions (`403`) | Zero views in `views.py`, `domain_views.py`, `accounts_views.py`, or `auth_views.py` check session token or role permissions | **P0 Critical** |
| 3 | Privilege escalation protection | Only `super_admin` can create/edit `super_admin` | Unauthenticated `POST /api/users/` with `role_id="super_admin"` returned `HTTP 201` (`SEC-08`) | **P0 Critical** |
| 4 | Token validation & session revocation | Server stores active tokens; deactivation revokes them | `AuthLoginView` generates `f"MXU-{uuid.uuid4().hex}"` **without saving it anywhere**; `AuthMeView` accepts `?username=` without checking any token (`SEC-07`) | **P0 Critical** |
| 5 | Frontend sidebar filtering | Hide unauthorized modules | `App.tsx` renders all `WORKING_NAV_ITEMS` and `OTHER_NAV_ITEMS` for every authenticated user | **P1 High** |
| 6 | Frontend direct URL route protection | Redirect or show Access Denied | `App.tsx` `<Route>` entries only check `isAuthenticated` boolean; entering `/roles` or `/accounts` directly works for any role | **P1 High** |
| 7 | Client-side demo auth fallback | Disabled in production builds | `authApi.ts` (line 146) and `Login.tsx` allow fallback `admin`/`pass123` login if backend unreachable | **P0 Critical** |
| 8 | Complete `ALL_PAGES` registry | Cover all 49 routes | `ALL_PAGES` covers 32 pages; **18 existing routes** (Certificates, OPD/IPD Masters, Utilities) have no RBAC entries | **P1 High** |
| 9 | Missing granular operations | Need `approve` (refunds, bills, lab verify, discharge) & `dispense` | Only `{access, view, create, edit, delete, print, export}` currently exist | **P2 Medium** |
| 10 | Super Admin vs Hospital Admin separation | `hospital_admin` restricted from `super_admin` role security | Seeded `hospital_admin` has identical `32/32` permissions as `super_admin` | **P1 High** |

## 3. Recommended Backend Permission Architecture
1. Add `sessions.json` (or SQL session table) storing `{ token, user_id, expires_at, revoked }`.
2. Add DRF `MixuTokenAuthentication` + `@require_page_permission(page_id, op)` / `HasPagePermission` permission class.
3. Enforce `deny-by-default`: every non-public route (`/api/health/`, `/api/auth/login/`, `/api/auth/setup-status/`, `/api/auth/initial-setup/`, `POST /api/demo-requests/`) requires a valid non-revoked token and checks `role.permissions[page_id][op]`.
4. Derive `actor_id` / `username` / `role` in `log_audit_event(...)` from `request.user`, never hardcoded `"admin"`.
