# P0 Critical Fixes — Implementation & Verification Details

## 1. `ISS-P0-01` — Stateful Authentication, Fail-Closed RBAC, Token Revocation & Escalation Controls
- **Root Cause:** Django REST Framework (`settings.py`) had `UNAUTHENTICATED_USER: None` without `DEFAULT_AUTHENTICATION_CLASSES` or `DEFAULT_PERMISSION_CLASSES`. `AuthLoginView` returned an unpersisted UUID token, `/api/auth/me/` accepted `?username=` spoofing, audit logs wrote hardcoded `"admin"`, and `UserDetailView` lacked privilege escalation or session-revocation controls.
- **Files Modified / Added:**
  - [security.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/security.py): Implemented `create_session`, `revoke_token`, `revoke_user_sessions` (persisted atomically via `InterProcessFileLock` in `MIXU_DATA_DIR/sessions.json`), `MixuAuthenticatedUser`, `MixuTokenAuthentication` (`Authorization: Bearer MXU-...` or `?token=` for GET PDF/export), and deny-by-default `MixuDefaultPermission` (`PUBLIC_ENDPOINTS`, `VIEW_ACCESS_RULES` mapping every `APIView`).
  - [__init__.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/__init__.py) & [settings.py](file:///C:/Users/kanth/Desktop/Project_1/backend/hospital_backend/settings.py): Registered `MixuTokenAuthentication` and `MixuDefaultPermission` as DRF defaults (plus startup guard inside `patients/__init__.py`).
  - [auth_views.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/auth_views.py) & [urls.py](file:///C:/Users/kanth/Desktop/Project_1/backend/patients/urls.py): Added `AuthLogoutView` (`/api/auth/logout/`), dynamic `_active_data_dir()` support, token-bound `AuthMeView`, active role enforcement at login, real `_actor(request)` attribution on all audit logs, opt-in default user seeding (`MIXU_SEED_DEFAULT_USERS=true` only — never on clean hospital installs), `super_admin` escalation & last-admin protection, and immediate `revoke_user_sessions()` on deactivation, role change, password reset, or deletion.
  - [authApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/authApi.ts): Added server-side `/api/auth/logout/` call on logout and made `hasPermission` fail closed when no session exists.
- **Verification Evidence:** `SecurityAndRBACEnforcementTests` (3/3 passed) and `whitebox_audit.py` (`SEC-01` through `SEC-08` all returned `HTTP 401`, `PASS`).

## 2. `ISS-P0-02` — Remove Hardcoded Client-Side Credential Fallbacks
- **Root Cause:** `authApi.ts` allowed hardcoded `admin`/`Admin@123`/`pass123` fallback login when the backend returned an error or was unreachable.
- **Files Modified:** [authApi.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/authApi.ts), [Login.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/Login/Login.tsx).
- **Fix Summary:** Removed all client-side default passwords. `authApi.login()` fails closed on 401/403 or network error unless explicit dev flag `VITE_ALLOW_OFFLINE_DEMO === 'true'` is enabled at build time.

## 3. `ISS-P0-03` — Dynamic Per-Install Django `SECRET_KEY` & Loopback `ALLOWED_HOSTS`
- **Root Cause:** Hardcoded static `SECRET_KEY` and wildcard `ALLOWED_HOSTS = ["*"]` in `settings.py`.
- **Files Modified:** [settings.py](file:///C:/Users/kanth/Desktop/Project_1/backend/hospital_backend/settings.py) (synced to `frontend/backend/hospital_backend/settings.py`).
- **Fix Summary:** Implemented `_resolve_secret_key()` using `DJANGO_SECRET_KEY` env var or generating/persisting a unique 48-byte URL-safe key in `MIXU_DATA_DIR/.secret_key`; restricted `ALLOWED_HOSTS` to `["127.0.0.1", "localhost", "[::1]", "testserver"]` unless overridden via `DJANGO_ALLOWED_HOSTS`.

## 4. `ISS-P0-04` — Centralized API Base URL & Global Auth Header Injection
- **Root Cause:** Seven frontend API modules independently hardcoded `http://127.0.0.1:8000/api` and omitted `Authorization: Bearer` tokens, breaking when Electron assigned a dynamic free backend port and under authenticated APIs.
- **Files Added / Modified:** [apiConfig.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/api/apiConfig.ts), [main.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/main.tsx), all 7 files in `frontend/src/api/*.ts`, and [patientReportsHelper.ts](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/utils/patientReportsHelper.ts).
- **Fix Summary:** Centralized `getApiBaseUrl()`, `getStoredSessionToken()`, `getAuthHeaders()`, and installed `installGlobalApiInterceptor()` in `main.tsx` to transparently attach `Authorization: Bearer <token>` on every `fetch()` to `/api/`.

## 5. `ISS-P0-05` — Fresh Installation Data Hygiene & Bed/Role Initialization
- **Root Cause:** `frontend/electron/main.cjs` seeded `doctors.json` as `[]` instead of `{"doctors": []}`, copied pre-occupied `beds.json`, and lacked initialization entries for `sessions.json`, `appointments.json`, `pharmacy_dispenses.json`, and `nursing_tasks.json`.
- **Files Modified:** [main.cjs](file:///C:/Users/kanth/Desktop/Project_1/frontend/electron/main.cjs), [beds.json](file:///C:/Users/kanth/Desktop/Project_1/frontend/build-resources/default-config/beds.json), [roles.json](file:///C:/Users/kanth/Desktop/Project_1/frontend/build-resources/default-config/roles.json).
- **Verification Evidence:** `24` default beds sanitized to `"status": "Vacant"`, `"is_occupied": false`, `null` patient links; `doctors.json` initialized as `{ doctors: [] }`; default `roles.json` updated with all 10 roles and 57 page IDs.
