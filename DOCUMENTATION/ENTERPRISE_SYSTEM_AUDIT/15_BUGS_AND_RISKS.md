# 15. Consolidated Bugs, Security Gaps & Architectural Risks

## Priority Legend
- **P0 (Critical Blocker):** Must fix before live hospital production use.
- **P1 (High):** Causes broken department boundaries, missing core workflows, or operational risk.
- **P2 (Medium):** Data quality, UX, or maintainability defect.

| ID | Bug / Risk | Evidence Location | Impact | Priority |
|---|---|---|---|---|
| `BUG-01` | Zero backend token validation or RBAC enforcement (`SEC-01..08` fail) | `settings.py`, `views.py`, `domain_views.py`, `accounts_views.py`, `auth_views.py` | Anyone can read/export patient PHI & financials or create `super_admin` unauthenticated | **P0** |
| `BUG-02` | Client-side demo fallback credentials in `authApi.ts` & `Login.tsx` | `frontend/src/api/authApi.ts`, `Login.tsx` | Bypasses real password auth if backend is temporarily unreachable | **P0** |
| `BUG-03` | Hardcoded `SECRET_KEY` in `settings.py` | `backend/hospital_backend/settings.py` | Weak cryptographic session/signing posture across installations | **P0** |
| `BUG-04` | Frontend API modules (`patientApi`, `clinicalApi`, `accountsApi`, `hospitalApi`, `masterApi`, `echoReportApi`, `authApi`) hardcode `127.0.0.1:8000` | `frontend/src/api/*.ts` | If Electron falls back from busy port `8000` to another port, all modules other than `Login` hit wrong port or `localStorage` | **P0** |
| `BUG-05` | Fresh-install `doctors.json` initialized as `[]` instead of `{"doctors": []}` & `beds.json` retains dev status | `frontend/electron/main.cjs` (`OPERATIONAL_ARRAY_FILES` vs `doctor_storage.py`), `backend/data/beds.json` | Fresh install doctor master schema mismatch until first write; seeded beds may show dev occupancy | **P0** |
| `BUG-06` | `App.tsx` ignores RBAC permissions on sidebar, direct routes, and role-based starting pages | `frontend/src/App.tsx` | Doctors/Accountants/Receptionists land on Registration & can access all 49 routes | **P1** |
| `BUG-07` | 18 existing routed pages omitted from `ALL_PAGES` / `REGISTERED_PAGES` | `auth_views.py`, `authApi.ts` | Certificates, OPD/IPD Masters, and Utility pages cannot be controlled in `/roles` | **P1** |
| `BUG-08` | Missing Pharmacy Dispensing, Lab Sample/Verification Queue, Nursing MAR, Appointments/Queue workflows | Missing pages & APIs | Hospital departments operate disconnected from doctor prescriptions & orders | **P1** |
| `BUG-09` | Billing accepts discount > subtotal & overpayment without clamping/error (`BND-04`) | `backend/patients/views.py` (`PatientBillView`) | Negative net or invalid negative balances possible on malformed requests | **P1** |
| `BUG-10` | Duplicate `/patient-registration-list` vs `/all-patient-history` & missing `admission_no` in `admissions.json` | `App.tsx`, `backend/data/admissions.json` | Redundant directory screens & missing formal IPD admission number field | **P2** |
| `BUG-11` | JSON flat-file rewrite bottleneck above 50k–200k records | `storage.py`, `scalability_benchmark_report.json` | `5.1s–10.8s` full-file rewrite at 100k–200k records | **P2** |
