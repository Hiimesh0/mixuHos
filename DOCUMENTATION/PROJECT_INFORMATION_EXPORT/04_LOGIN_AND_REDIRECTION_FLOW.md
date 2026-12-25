# 04. Login and Page Redirection Flow

## 1. First-Time Setup Detection (`Login.tsx`)
1. Browser opens `#/login`.
2. `Login.tsx` calls `GET /api/auth/setup-status/` (`InitialSetupStatusView`).
3. If `users.json` has 0 users (`needs_setup: true`), UI renders **First-Time Setup** (`setup-fullname`, `setup-username`, `setup-email`, `setup-password`, `setup-confirm`) posting to `POST /api/auth/initial-setup/`.
4. Creating initial `super_admin` logs `INITIAL_ADMIN_SETUP` in `audit_logs.json` and transitions to **Sign In**.

## 2. Standard Login & Redirection Flow
```text
Login Page (#/login)
  ↓ User submits username + password
POST /api/auth/login/ (AuthLoginView)
  ↓ PBKDF2-SHA256 / legacy SHA-256 hash verification + active user & active role check
Token Created (MXU-<uuid>) → Persisted in MIXU_DATA_DIR/sessions.json (24h TTL)
  ↓ Response returns { user, role, permissions, token }
authApi.login() stores session in localStorage('mixu_session') & localStorage('auth'='true')
  ↓ App.tsx calls authApi.getLandingRouteForSession()
Reads role.landing_route (validated against role's accessible permissions)
  ↓ React Router navigates to Starting Dashboard
Sidebar renders filtered NAVIGATION_TREE items matching role permissions
```

## 3. Exact Role Landing Routes (`roles.json` + `authApi.getLandingRouteForSession()`)
| Role | Landing Route | Verified Status |
|---|---|---|
| `super_admin` | `/hospital-dashboard` | Verified |
| `hospital_admin` | `/hospital-dashboard` | Verified |
| `doctor` | `/doctor-dashboard` | Verified |
| `receptionist` | `/patient-registration` | Verified |
| `nurse` | `/nursing-station` | Verified |
| `pharmacist` | `/pharmacy-dispensing` | Verified |
| `lab_technician` | `/lab-queue` | Verified |
| `billing_cashier` | `/billing` | Verified |
| `accountant` | `/accounts` | Verified |
| `it_admin` | `/users` | Verified |

## 4. Direct URL Navigation, Logout & Session Expiration
- **Direct URL (Unauthenticated):** `<Routes>` when `!isAuthenticated` matches `<Route path="*" element={<Navigate to="/login" replace />} />`.
- **Direct URL (Authenticated, Unauthorized Page):** `<ProtectedRoute pageId="...">` checks `authApi.hasPermission(pageId, 'access')`; if `false`, renders `<AccessDenied />` instead of the component. Any direct API call returns `HTTP 403 Forbidden`.
- **Logout (`handleLogout` → `authApi.logout()`):** Calls `POST /api/auth/logout/` to mark token `revoked: true` in `sessions.json`, clears `mixu_session`, `isAuthenticated`, `userName`, `userRole`, and calls `clearOperationalBrowserCaches()`.
- **Session Expiration / Revocation:** Tokens expire after 24 hours (`expires_at`) or immediately upon logout, user deactivation (`is_active=false`), or password reset (`revoke_user_sessions()`). Subsequent API calls receive `HTTP 401 Unauthorized`.
