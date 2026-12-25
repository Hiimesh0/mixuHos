# 07. Role-Based Starting Page Recommendations

## Current Behavior (`frontend/src/App.tsx`)
Currently lines `1395–1396` and `Login.tsx` line `86` hardcode the starting page for **every user and every role** to `/patient-registration`:
```tsx
<Route path="/login" element={<Navigate to="/patient-registration" replace />} />
<Route path="/" element={<Navigate to="/patient-registration" replace />} />
```
This causes an Accountant, Doctor, Nurse, Lab Technician, or System Admin to always land on the Reception OPD registration form.

---

## Recommended Starting Page per Role

| Role | Current Start Page | Recommended Start Page | Existing or Missing? | Rationale |
|---|---|---|---|---|
| **Super Administrator** | `/patient-registration` | `/admin-dashboard` (fallback `/accounts`) | **Missing** (use `/accounts` temporarily until built) | Needs instant hospital KPIs, system health, pending demo/refund approvals, and audit alerts |
| **Hospital Administrator** | `/patient-registration` | `/hospital-dashboard` | **Missing** | Needs bed occupancy, OPD/IPD counts, doctor load, revenue vs collections |
| **Receptionist / Front Desk** | `/patient-registration` | `/patient-registration` | **Exists** | **Correct** — immediate patient registration, UHID scan, and Today's Patients |
| **Doctor / Consultant** | `/patient-registration` | `/doctor-dashboard` (fallback `/patient-history`) | **Missing** | Needs Today's OPD queue / My Appointments / Assigned IPD patients / Pending report reviews |
| **Nurse / Staff Nurse** | `/patient-registration` | `/nursing-dashboard` (fallback `/room-status`) | **Missing** | Needs Ward/Bed board, MAR due tasks, vitals alerts |
| **Pharmacist** | `/patient-registration` | `/pharmacy-dashboard` | **Missing** | Needs pending prescription dispensing queue & low-stock/expiry alerts |
| **Laboratory Technician** | `/patient-registration` | `/lab-dashboard` (fallback `/investigation-ordered`) | **Missing** | Needs Pending Samples & Tests In-Progress queue |
| **Billing Executive / Cashier** | `/patient-registration` | `/billing` | **Exists** | Immediate OPD/IPD billing, pending invoices, receipts |
| **Accountant** | `/patient-registration` | `/accounts` | **Exists** | Immediate financial summary, reconciliation, PDF/Excel/CSV reports |
| **IT Administrator** | `/patient-registration` | `/system-admin` (fallback `/users`) | **Missing** | Needs `/api/health/`, backups, user/role controls, audit log monitor |

**Implementation Rule:** Store `landing_route` on each role record in `roles.json` (editable by Super Admin in `/roles`), and resolve `/` + post-login navigation via `getDefaultRouteForSession(session)`.
