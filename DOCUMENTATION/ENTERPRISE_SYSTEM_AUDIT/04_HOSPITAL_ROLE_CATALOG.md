# 04. Enterprise Hospital Role Catalog (58 Roles Audited)

Evaluation of all 58 enterprise hospital roles against Mixu Hospital's current architecture (`backend/data/roles.json` & configurable RBAC).

**Classification Key:**
- **Essential Core (Seeded):** Required out-of-the-box for almost every hospital.
- **Essential Missing (Seed):** Core hospital department role currently missing from default `roles.json`.
- **Configurable Role (Optional):** Supported via custom role creation in `/roles`, should not bloat default UI unless enabled.
- **Out of Scope (Current Release):** Dedicated ERP/Facility/HR subsystem not yet built in Mixu.

| # | Role | Category | Mixu Status | Enterprise Need | Distinct Permissions Needed? |
|---|---|---|---|---|---|
| 1 | Super Administrator | A. Admin | **Seeded (`super_admin`)** | Essential Core | Yes — exclusive control over system security, roles, backups, super-admin creation |
| 2 | Hospital Administrator | A. Admin | **Seeded (`hospital_admin`)** | Essential Core | Yes — hospital operations & staff management, NO `super_admin` escalation |
| 3 | Hospital Director / CEO | A. Admin | Missing | Configurable (Executive) | Read-only executive KPIs + high-value financial/refund approval |
| 4 | Operations Manager | A. Admin | Missing | Configurable | Bed utilization, OPD/IPD throughput, masters (no clinical edits) |
| 5 | Department Head | A. Admin | Missing | Configurable | Department-scoped doctor/duty/clinical QA view |
| 6 | Medical Superintendent | A. Admin | Missing | Configurable | Clinical governance, MLC/Death certificate sign-off, OT & ICU oversight |
| 7 | HR Manager | A. Admin | Missing | Out of Scope | Payroll/attendance/HR module does not exist in Mixu |
| 8 | Compliance / Quality Manager | A. Admin | Missing | Configurable | Audit logs (`/api/audit-logs/`), NABH/incident metrics (Read-only) |
| 9 | Receptionist | B. Reception | **Seeded (`receptionist`)** | Essential Core | Yes — registration, admissions, bed board (no financial/admin settings) |
| 10 | Front Desk Executive | B. Reception | Missing | Configurable (Alias of Receptionist) | Same as Receptionist + Appointment booking |
| 11 | Patient Registration Executive | B. Reception | Missing | Configurable (Scoped) | Registration + UHID sticker only (no bed allocation/billing) |
| 12 | Appointment Coordinator | B. Reception | Missing | Essential Missing (Workflow Missing) | Appointment calendar & token queue only |
| 13 | Patient Relationship / Help Desk | B. Reception | Missing | Configurable | Read-only patient status & Intercomm/Contacts |
| 14 | Medical Records Executive (MRD) | B. Reception | Missing | Configurable | All Patient History, Discharge Summaries, Certificates (Print/Export) |
| 15 | Doctor / Consultant | C. Clinical | **Seeded (`doctor`)** | Essential Core | Yes — EMR, prescriptions, orders, Echo/Lab viewing, DVP, Discharge (no Billing Admin) |
| 16 | Specialist Doctor | C. Clinical | Missing | Configurable (Alias/Subtype of Doctor) | Specialty templates (Cardiology Echo/TMT) |
| 17 | Resident Doctor | C. Clinical | Missing | Configurable | Inpatient orders/vitals/notes; final Discharge requires Consultant counter-sign |
| 18 | Junior Doctor | C. Clinical | Missing | Configurable | Restricted orders & draft clinical notes |
| 19 | Surgeon | C. Clinical | Missing | Configurable | OT Entry, surgical notes, Operation Charges tariff view |
| 20 | Nursing Superintendent | C. Clinical | Missing | Configurable | Multi-ward nurse supervision & shift handover |
| 21 | Nurse / Staff Nurse | C. Clinical | **Essential Missing** | **Essential Core** | Yes — Ward status, vitals, MAR, nursing notes (no Billing/Admin) |
| 22 | Ward Nurse | C. Clinical | Missing | Configurable | Ward-scoped vitals & bed care |
| 23 | ICU Nurse | C. Clinical | Missing | Configurable | Critical care vitals & ICU bed chart |
| 24 | Emergency Department Staff | C. Clinical | Missing | Configurable | Rapid registration, triage, MLC initiation |
| 25 | Clinical Assistant | C. Clinical | Missing | Configurable | Vitals intake & template prep |
| 26 | Laboratory Technician | D. Diagnostics | **Essential Missing** | **Essential Core** | Yes — Test queue, sample tracking, result entry (cannot alter bills/clinical orders) |
| 27 | Laboratory Manager | D. Diagnostics | Missing | Configurable | Lab QC, verify reports, test master |
| 28 | Radiologist | D. Diagnostics | Missing | Configurable | Imaging report entry, verify & sign |
| 29 | Radiology Technician | D. Diagnostics | Missing | Configurable | Imaging queue & scan acquisition |
| 30 | ECG Technician | D. Diagnostics | Missing | Configurable | ECG orders & tracing upload |
| 31 | Echo Technician | D. Diagnostics | Missing | Configurable | Draft 2D Echo (`echo-report`) without Finalize/Billing permission |
| 32 | Sonography Technician | D. Diagnostics | Missing | Configurable | USG queue & draft notes |
| 33 | Pathologist | D. Diagnostics | Missing | Configurable | Final verification & digital sign-off of lab results |
| 34 | Pharmacist | E. Pharmacy | **Essential Missing** | **Essential Core** | Yes — Prescription queue, dispensing, stock deduction, batch/expiry (workflow missing) |
| 35 | Pharmacy Manager | E. Pharmacy | Missing | Configurable | Pharmacy POs, vendor returns, price/margin adjustments |
| 36 | Pharmacy Assistant | E. Pharmacy | Missing | Configurable | Packing & dispensing under Pharmacist sign-off |
| 37 | Inventory Manager | E. Pharmacy | Missing | Configurable | Central stores, stock transfers, reorder thresholds |
| 38 | Storekeeper | E. Pharmacy | Missing | Configurable | GRN / goods receipt & batch entry |
| 39 | Purchase Manager | E. Pharmacy | Missing | Out of Scope | Supplier POs & procurement ERP missing |
| 40 | Supplier / Vendor Executive | E. Pharmacy | Missing | Out of Scope | External portal / vendor module missing |
| 41 | Billing Executive | F. Finance | **Essential Missing** | **Essential Core** | Yes — Invoice creation, IPD/OPD billing, tariffs (cannot approve high-value refunds) |
| 42 | Cashier | F. Finance | **Essential Missing** | **Essential Core** | Yes — Receipts, deposits, part-payment collection, shift cash handover |
| 43 | Accounts Manager | F. Finance | Missing | Configurable | Day closing, ledger audit, P&L exports, refund sign-off |
| 44 | Accountant | F. Finance | **Seeded (`accountant`)** | Essential Core | Yes — Accounts dashboard, reconciliation, exports (read-only on clinical/billing) |
| 45 | Insurance / TPA Executive | F. Finance | Missing | Configurable | Pre-auth, TPA claims, Insurance Master |
| 46 | Insurance Approval Coordinator | F. Finance | Missing | Configurable | Credit approval for insured IPD admissions |
| 47 | Refund / Credit Approval Manager | F. Finance | Missing | Configurable | Exclusive `approve_refund` / `cancel_bill` permission |
| 48 | Housekeeping Manager | G. Support | Missing | Out of Scope | Bed sanitation & housekeeping tasks module missing |
| 49 | Housekeeping Staff | G. Support | Missing | Out of Scope | Same as above |
| 50 | Maintenance Manager | G. Support | Missing | Out of Scope | Facility engineering CMMS missing |
| 51 | Biomedical Equipment Tech | G. Support | Missing | Out of Scope | Equipment calibration/maintenance module missing |
| 52 | Security Manager | G. Support | Missing | Out of Scope | Visitor/gate pass security module missing |
| 53 | Ambulance / Transport Coord | G. Support | Missing | Out of Scope | Fleet/dispatch module missing |
| 54 | Dietary / Nutrition Staff | G. Support | Missing | Out of Scope | Diet kitchen module missing |
| 55 | IT Administrator | H. IT | **Essential Missing** | Configurable / Core | User/Role management, `/api/health/`, backups, audit logs (NO patient clinical edit) |
| 56 | System Support Executive | H. IT | Missing | Configurable | Health diagnostics, password resets (no direct PHI export) |
| 57 | Data / Reporting Analyst | H. IT | Missing | Configurable | Anonymized aggregate analytics & exports |
| 58 | Auditor / Read-only Auditor | H. IT | Missing | Configurable | Immutable read-only access to audit logs & financial ledger |

**Summary:** Of **58** enterprise roles, **5** are seeded today, **5 additional core roles** (`Nurse`, `Pharmacist`, `Laboratory Technician`, `Billing Executive / Cashier`, `IT Administrator`) are **essential missing defaults**, **38** are well-served as optional configurable roles via `/roles`, and **10** (HR, Procurement/Vendor, Housekeeping, Maintenance, Biomed, Security, Ambulance, Dietary) belong to subsystems outside Mixu's current product scope.
