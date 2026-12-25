# 08. Missing Pages & Feature Gap Analysis

## Category 1: Critical Missing Pages (P0 — Blocks Real Hospital Multi-Department Workflows)

| Missing Page | Department | Required Roles | Purpose | Priority | Dependencies | Suggested Route |
|---|---|---|---|---|---|---|
| **Doctor Dashboard ("My Patients")** | Clinical | Doctor, Consultant, Resident | View today's OPD queue, IPD patients, pending lab/echo sign-offs | **P0** | Appointments/Visits, Investigations, Echo | `/doctor-dashboard` |
| **Appointment Scheduling & Queue / Token Board** | Reception / OPD | Receptionist, Appointment Coord, Doctor | Book time slots, patient check-in, doctor queue & token numbers | **P0** | Doctor Master, Patient Registration | `/appointments` |
| **Pharmacy Dispensing & Stock Ledger** | Pharmacy | Pharmacist, Pharmacy Manager | Consume doctor prescriptions, verify, deduct batch/expiry stock, print pharmacy bill | **P0** | Medicine Master, Patient History Rx, Billing | `/pharmacy-dispensing` |
| **Lab Sample Collection & Verification Queue** | Diagnostics | Lab Tech, Pathologist, Phlebotomist | Track Order → Sample Collected (Barcode) → Processing → Pathologist Verified | **P0** | Investigation Ordered, Report Template | `/lab-queue` |
| **Nursing Station / MAR & Care Sheet** | Nursing | Nurse, Ward Nurse, ICU Nurse | Vitals chart, Medication Administration Record (MAR), Doctor order execution, Shift handover | **P0** | Indoor Register, Room Status, Rx | `/nursing-station` |
| **Hospital Admin / Executive Dashboard** | Administration | Super Admin, Hospital Admin | Live KPIs across OPD, IPD, Beds, Finance, Diagnostics, Approvals | **P0** | Accounts API, Admissions, Beds, Patients | `/hospital-dashboard` |
| **Security Audit Log Viewer UI** | IT / Compliance | Super Admin, IT Admin, Auditor | Search/filter/export `/api/audit-logs/` (currently backend-only!) | **P0** | `/api/audit-logs/` | `/audit-logs` |

---

## Category 2: Important Missing Pages (P1 / P2 — Day-to-Day Operational Control)

| Missing Page | Department | Required Roles | Purpose | Priority | Dependencies | Suggested Route |
|---|---|---|---|---|---|---|
| **Refund & Bill Cancellation Approval** | Finance | Refund Approval Mgr, Accounts Mgr, Admin | Controlled workflow for bill voids, reversals, and refunds with reason + audit trail | **P1** | Billing, Inpatient Bill, Accounts | `/refund-approvals` |
| **Expense & Petty Cash Ledger** | Finance | Accountant, Accounts Mgr | Track hospital operational expenses, doctor payouts, true Net P&L | **P1** | Accounts Module | `/expenses` |
| **Day Closing / Shift Cash Handover** | Billing / Cash | Cashier, Accountant | Daily cash/card/UPI denomination reconciliation & cashier sign-off | **P1** | Receipts, Deposits, Accounts | `/day-closing` |
| **Pharmacy Purchase Orders & Batch/Expiry Stock** | Pharmacy / Store | Pharmacist, Storekeeper, Purchase Mgr | Batch numbers, expiry dates, GRN stock-in, low-stock alerts | **P1** | Medicine Master | `/pharmacy-inventory` |
| **Insurance / TPA Claims & Pre-Auth** | Billing / TPA | Insurance Exec, IPD Billing | Track cashless pre-authorization, approval amounts, claim settlement | **P1** | Insurance Master, Indoor Register, Inpatient Bill | `/tpa-claims` |
| **IT System Health & Backup/Restore Console** | IT | Super Admin, IT Admin | Monitor `/api/health/`, logs (`backend.log`), manual backup/restore of JSON/DB | **P2** | `/api/health/`, Storage Layer | `/system-admin` |

---

## Category 3: Advanced Enterprise Features (P3 — Multispecialty / Multi-Branch Scale)

| Missing Page | Department | Required Roles | Purpose | Priority | Dependencies | Suggested Route |
|---|---|---|---|---|---|---|
| **Multi-Branch / Facility Switcher** | Corporate | Super Admin, CEO | Separate or consolidated branch data | **P3** | PostgreSQL Migration | `/branches` |
| **ICU Flowsheet & Critical Care Chart** | ICU | ICU Nurse, Intensivist | Hourly ventilator, ABG, infusion charts | **P3** | Nursing Station, Admissions | `/icu-chart` |
| **Blood Bank & Cross-Match** | Diagnostics | Blood Bank Tech | Donor/component stock, cross-match logs | **P3** | Lab Queue, Admissions | `/blood-bank` |
| **Interdepartmental Referrals & Consults** | Clinical | Doctor, Specialist | Cross-specialty referral tracking | **P3** | Doctor Dashboard, EMR | `/referrals` |
| **HR / Roster & Housekeeping / Biomed CMMS** | Operations | HR, Housekeeping, Biomed | Staff duty roster, bed turnaround, equipment PM | **P3** | Master Config | `/operations` |
