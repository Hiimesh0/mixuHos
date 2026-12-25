# 00 — Executive Summary: MixuHos vs. Danphe EMR

**Comparison Basis:** Direct source-code inspection of **MixuHos** (`C:\Users\kanth\Desktop\Project_1`) vs. **Danphe EMR** (`https://github.com/opensource-emr/hospital-management-emr.git`, **.NET Framework 4.6.1**, **Angular 7.1.0**, **137 ASP.NET Controllers**, **45 EF6 `DbContext`s**, **50 Angular modules**).  
**Mode:** Strictly read-only architectural & feature gap analysis.

## 1. 50-Module Coverage Breakdown (MixuHos vs. Danphe EMR)
| Mixu Status | Count | % of 50 Modules |
|---|---:|---:|
| **IMPLEMENTED** | 18 | 36% |
| **PARTIALLY IMPLEMENTED** | 16 | 32% |
| **DISCONNECTED** | 1 | 2% |
| **MISSING** | 15 | 30% |
| **NOT VERIFIED** | 0 | 0% |
| **NOT APPLICABLE** | 0 | 0% |

## 2. Critical Architectural & Security Finding (`P0`)
- **`domain_views.py` Missing Auth/Permissions:** While `views.py`, `accounts_views.py`, and `auth_views.py` enforce `SessionTokenAuthentication` + `HasPagePermission`, `GenericRepositoryListCreateView` and `GenericRepositoryDetailView` in `backend/patients/domain_views.py` currently declare **no `authentication_classes` or `permission_classes`**, and `settings.py` has no global `DEFAULT_PERMISSION_CLASSES`. Securing `GenericRepositoryListCreateView` / `GenericRepositoryDetailView` is **P0 #1**.

## 3. Top 10 Features Mixu Should Implement First
1. **Enforce Auth & RBAC on `domain_views.py` (`P0`)** — Protect admissions, deposits, pharmacy, lab, expenses, TPA, and blood bank endpoints.
2. **Atomic Admission + Bed Allocation & Bed Transfer History (`P0`/`P1`)** — Prevent double-booking and support split-tariff room transfers.
3. **Medicine Batch, Expiry (FEFO) & Atomic Stock Ledger (`P0`)** — Replace flat stock on `MedicineMaster` with batch-level tracking.
4. **Doctor Rx -> Pharmacy Dispense Queue Integration (`P1`)** — Connect `PatientHistory` / `StandardPrescriptionMaster` directly to `PharmacyDispensing`.
5. **Pharmacy Procurement Cycle: Supplier, PO, GRN (`P1`)** — Enable real hospital pharmacy stock inward and supplier payables.
6. **Structured Lab Test Master, Sample Collection & Analyte Results (`P1`)** — Add reference ranges, abnormal flags, and sample barcoding.
7. **Unified Patient 360 Encounter Timeline (`P1`)** — Aggregate OPD, IPD, Rx, Lab, Echo, and Billing in one view.
8. **Auto-Sync Clinical Orders & IPD Consumables to Billing (`P1`)** — Eliminate manual re-entry of lab/pharmacy/nursing charges into `Billing` / `InpatientBill`.
9. **Nursing Vitals Charting & Medication Administration Record (MAR) (`P1`)** — Upgrade `NursingStation` beyond generic tasks.
10. **Emergency Triage & ER Board (`P2`)** — Separate emergency intake/triage from routine OPD registration.
