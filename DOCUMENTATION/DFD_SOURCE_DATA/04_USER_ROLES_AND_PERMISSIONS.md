# DFD SOURCE DATA: USER ROLES AND PERMISSION MATRIX

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-04`  

---

## 1. USER ROLES & SYSTEM BOUNDARIES

Mixu Infosystem provides role-based operational segregation across clinical, nursing, administrative, and financial workflows.

```
       ┌───────────────────────────┐
       │     System Administrator  │  (All modules, Master configurations)
       └─────────────┬─────────────┘
                     │
       ┌─────────────┴─────────────┐
       │   Medical Director / Supt. │  (Clinical audits, Daily dashboards)
       └─────────────┬─────────────┘
                     │
 ┌───────────────────┼───────────────────┬───────────────────┐
 │                   │                   │                   │
 ▼                   ▼                   ▼                   ▼
Reception Desk   OPD Consultant     IPD Inpatient Desk   Cashier / Billing
(Registration,   (Patient History,  (Admission, Bed      (OPD Bills,
 List, Stickers)  Rx Prescriptions)  Rounds, Discharge)   Inpatient Ledger)
```

---

## 2. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

| Module / Route | Receptionist | OPD Doctor | IPD Consultant | Ward Nurse | Billing Cashier | Diagnostic Tech | Administrator |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `/patient-registration` | **CRUD+P** | Read | Read | Read | Read | Read | **CRUD+P** |
| `/patient-registration-list`| **CRUD** | Read | Read | Read | Read | Read | **CRUD** |
| `/patient-history` | Read | **CRUD+P** | Read | Read | None | Read | **CRUD+P** |
| `/dr-visit-procedure` | None | Read | **CRUD** | **CRUD** | Read | None | **CRUD** |
| `/indoor-option` (Admission)| **CRU** | Read | Read | **CRUD** | Read | None | **CRUD** |
| `/indoor-summary` | Read | Read | Read | **RU** | Read | None | **CRUD** |
| `/bed-master` | Read | None | None | **RU** | None | None | **CRUD** |
| `/room-type-master` | Read | None | None | None | None | None | **CRUD** |
| `/billing` (OPD Bill) | Read | None | None | None | **CRUD+P** | None | **CRUD+P** |
| `/inpatient-bill` | None | None | Read | Read | **CRUD+P** | None | **CRUD+P** |
| `/deposit-entry` | None | None | None | Read | **CRUD+P** | None | **CRUD+P** |
| `/inpatient-receipt` | None | None | None | None | **RP** | None | **CRUD+P** |
| `/discharge-card` | None | None | **CRUD+P** | **RU+P** | None | None | **CRUD+P** |
| `/ot-entry` | None | None | **CRUD** | **RU** | Read | None | **CRUD** |
| `/investigation-ordered` | None | **CR** | **CR** | **RU** | Read | **CRUD** | **CRUD** |
| `/echo-report` | None | Read | Read | None | None | **CRUD+P** | **CRUD+P** |
| `/doctor-master` | Read | Read (Self) | Read (Self) | Read | Read | Read | **CRUD** |
| `/medicine-master` | None | Read | Read | Read | Read | None | **CRUD** |
| `/opd-charges-master` | None | None | None | None | Read | None | **CRUD** |
| Certificates (Medical/MLC) | Read | **CRUD+P** | **CRUD+P** | Read | None | None | **CRUD+P** |
| `/today-report-dashboard` | Read | Read | Read | Read | Read | Read | **CRUD** |

*Legend: **C** = Create, **R** = Read, **U** = Update, **D** = Delete, **P** = Print.*

---

## 3. AUTHENTICATION & SESSION MECHANISMS

- **Login Screen:** `frontend/src/components/Login/Login.tsx` (`/login`).
- **Authentication State:** Client session token stored in `localStorage` (`mixu_auth_token`, `mixu_user_role`).
- **Offline / Static Mode Bypass:** When running under GitHub Pages, the application permits direct access to functional modules via hash routing (`#/patient-registration`) to ensure operational continuity without server-side cookie authentication dependencies.
- **Backend Session Control:** Django REST Framework `SessionAuthentication` and `BasicAuthentication` configured in `settings.py` for API requests originating from authorized intranet terminals.

