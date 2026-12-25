# 11. Actual System Flow Diagrams

## 1. Complete Application Architecture (`VERIFIED`)

```mermaid
flowchart LR
  User["Windows User / Browser"] --> Electron["Electron Main (electron/main.cjs)"]
  Electron --> Static["Local HTTP Static Server (dist/ + /mixu-config.js)"]
  Electron --> Backend["Packaged Django DRF (mixu-backend.exe :8000+)"]
  Static --> ReactApp["React 19 + HashRouter + apiConfig Interceptor"]
  ReactApp -->|HTTP + Bearer MXU Token| Backend
  Backend --> Auth["security.py (MixuTokenAuthentication + MixuDefaultPermission)"]
  Auth --> Store{"Storage Mode"}
  Store -->|Default Desktop| JSON["MIXU_DATA_DIR/*.json + InterProcessFileLock"]
  Store -->|Optional MIXU_DB_ENGINE| SQL["SQLite / PostgreSQL (models.py)"]
```

## 2. Login and Role Redirection (`VERIFIED`)

```mermaid
flowchart TD
  Start["#/login"] --> SetupCheck["GET /api/auth/setup-status/"]
  SetupCheck -->|0 users| SetupUI["First-Time Admin Setup -> POST /api/auth/initial-setup/"]
  SetupUI --> SignIn
  SetupCheck -->|users exist| SignIn["Sign In Form -> POST /api/auth/login/"]
  SignIn -->|Invalid| Err["HTTP 401 Error"]
  SignIn -->|Valid| Session["Write sessions.json + localStorage('mixu_session')"]
  Session --> Redirect["authApi.getLandingRouteForSession()"]
  Redirect -->|super_admin / hospital_admin / accountant| HD["/hospital-dashboard or /accounts"]
  Redirect -->|doctor| DD["/doctor-dashboard"]
  Redirect -->|receptionist| PR["/patient-registration"]
  Redirect -->|nurse| NS["/nursing-station"]
  Redirect -->|pharmacist| PD["/pharmacy-dispensing"]
  Redirect -->|lab_technician| LQ["/lab-queue"]
  Redirect -->|billing_cashier| BL["/billing"]
  Redirect -->|it_admin| US["/users"]
```

## 3. Role-Wise Navigation (`VERIFIED`)

```mermaid
flowchart LR
  Session["mixu_session.permissions"] --> Sidebar["NavigationBar filters NAVIGATION_TREE (access=true)"]
  Session --> Guard["ProtectedRoute pageId check"]
  Guard -->|Permitted| Page["Render Module Page"]
  Guard -->|Denied| Denied["Render AccessDenied"]
```

## 4. Patient Lifecycle (`VERIFIED`)

```mermaid
flowchart LR
  Reg["/patient-registration POST /api/patients/"] --> UHID["Assign UHID-####"]
  UHID --> Search["/all-patient-history & /patient-past-info"]
  UHID --> Appt["/appointments"]
  UHID --> Bill["/billing"]
  UHID --> Del{"DELETE /api/patients/uhid/"}
  Del -->|Admitted IPD| Block["HTTP 409 Conflict"]
  Del -->|Has Bills/Clinical| Archive["is_active=false (Audit Preserved)"]
  Del -->|No History| Erase["Hard Delete"]
```

## 5. Doctor Workflow (`PARTIALLY IMPLEMENTED` — Rx Queue Disconnected)

```mermaid
flowchart LR
  DW["/doctor-dashboard"] --> Queue["Update Appointment Status"]
  DW --> PH["/patient-history (Clinical Notes & Rx)"]
  DW --> IO["/investigation-ordered"]
  DW --> ER["/echo-report"]
  PH -.->|"DISCONNECTED: not queued to Pharmacy"| Pharm["/pharmacy-dispensing"]
```

## 6. Nursing Workflow (`VERIFIED`)

```mermaid
flowchart LR
  NS["/nursing-station"] --> Sel["Select Admitted Patient"]
  Sel --> Task["POST /api/nursing-tasks/ (Vitals / MAR / Handover)"]
  Task --> Done["PUT /api/nursing-tasks/id/ (Administered / Completed)"]
```

## 7. Pharmacy Workflow (`PARTIALLY IMPLEMENTED` — Dispensing Verified, PO/Returns Missing)

```mermaid
flowchart LR
  PD["/pharmacy-dispensing"] --> StockCheck["Read /api/medicines/ stockQty"]
  StockCheck -->|qty <= stockQty| Disp["POST /api/pharmacy/dispense/ (store._lock + self._lock)"]
  Disp --> Deduct["Deduct medicines.json + Create DSP-*"]
  PO["Supplier / Purchase Order / Returns"] -.->|MISSING| PD
```

## 8. Laboratory Workflow (`VERIFIED`)

```mermaid
flowchart LR
  Ord["/investigation-ordered POST /api/investigations/"] --> LQ["/lab-queue (Pending)"]
  LQ --> Res["Enter Test Results + PUT /api/investigations/id/"]
  Res --> Ver["Status: Completed / Verified"]
  Ver --> View["Visible in /today-report-dashboard & Patient Reports Modal"]
```

## 9. Radiology / Echo Workflow (`VERIFIED`)

```mermaid
flowchart LR
  ER["/echo-report"] --> Draft["POST/PUT /api/echo-reports/"]
  Draft --> Fin["POST /api/echo-reports/id/finalize/ (Locked)"]
  Fin --> Print["Print / jsPDF + Patient Reports Index"]
```

## 10. Billing and Payment Workflow (`VERIFIED`)

```mermaid
flowchart LR
  Src["/billing or Registration Bill Modal"] --> Calc["POST /api/patients/id/bill/ (Validate discount & payment)"]
  Calc --> Inv["Save bills.json (OPD2627/...)"]
  Inv --> PDF["GET /api/patients/id/bill.pdf"]
```

## 11. Accounts Workflow (`VERIFIED` — Dispenses Not Rolled Into Summary)

```mermaid
flowchart LR
  Bills["bills.json + deposits.json"] --> Sum["GET /api/accounts/summary/ & /transactions/"]
  Sum --> AD["/accounts (KPIs + PDF/Excel/CSV Export)"]
  FO["/finance-operations"] --> Ref["Refund Request -> Accountant Approve"]
  FO --> Exp["Expenses, Cashier Closing, TPA Claims"]
```

## 12. Inventory Workflow (`PARTIALLY IMPLEMENTED`)

```mermaid
flowchart LR
  MM["/medicine-master"] --> Qty["Edit stockQty & sellingPrice"]
  Qty --> PD["/pharmacy-dispensing Atomic Deduction"]
  Suppliers["Suppliers / PO / Batch FEFO / Stock Ledger"] -.->|MISSING| MM
```

## 13. Admission and Discharge (`VERIFIED` — Discharge Billing Clearance Soft/Manual)

```mermaid
flowchart LR
  IR["/indoor-register POST /api/admissions/"] --> BedOcc["Atomic Bed Allocate (Occupied)"]
  BedOcc --> IPDCare["/deposit-entry, /dr-visit-procedure, /ot-entry, /inpatient-bill"]
  IPDCare --> DC["/discharge-card POST /api/discharges/"]
  DC --> BedFree["Mark Discharged + release_bed (Vacant)"]
```

## 14. Administration Workflow (`VERIFIED`)

```mermaid
flowchart LR
  Admin["Super / Hospital / IT Admin"] --> Roles["/roles (roles.json)"]
  Admin --> Users["/users (users.json + revoke_user_sessions)"]
  Admin --> Audit["/audit-logs (audit_logs.json)"]
  Admin --> Sys["/system-health (Sanitized ZIP Backup)"]
  Admin --> P3["/enterprise-p3 (Branches, Blood Bank, FHIR R4)"]
```

## 15. Cross-Department Data Flow (`VERIFIED` Core / `DISCONNECTED` Rx & Pharmacy Revenue)

```mermaid
flowchart TD
  Pat["Patient Registration (uhid)"] --> Appt["OPD Appointments"]
  Pat --> IPD["Indoor Register (ipd_no + bed_number)"]
  Appt --> Doc["Doctor Workbench"]
  IPD --> Nurse["Nursing Station"]
  Doc --> Lab["Lab Investigations"]
  Lab --> Reports["Patient Reports Modal & Dashboard"]
  Pat --> Bill["OPD/IPD Billing"]
  Bill --> Acc["Accounts & Finance"]
  Doc -.->|DISCONNECTED| Pharm["Pharmacy Dispensing"]
  Pharm -.->|DISCONNECTED| Acc
```

## 16. Database Entity Relationship Diagram (`models.py` + `MIXU_DATA_DIR/*.json`)

```mermaid
erDiagram
  HospitalPatientRecord ||--o{ HospitalAppointmentRecord : "uhid (logical)"
  HospitalPatientRecord ||--o{ HospitalAdmissionRecord : "uhid (logical)"
  HospitalPatientRecord ||--o{ HospitalBillRecord : "uhid (logical)"
  HospitalPatientRecord ||--o{ BloodBankUnitRecord : "reserved_uhid (logical)"
  HospitalRoleRecord ||--o{ HospitalStaffRecord : "role_id (logical)"
  HospitalBranchRecord ||--o{ HospitalPatientRecord : "branch_code"
  HospitalAuditLogRecord {
    string event_id
    string username
    string action
    string module
  }
```
