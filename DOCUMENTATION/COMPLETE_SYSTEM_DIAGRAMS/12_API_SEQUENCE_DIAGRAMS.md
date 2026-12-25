# MIXU INFOSYSTEM — API SEQUENCE DIAGRAMS

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `API-SEQ-12`  
**Status:** Complete Forensic Network & Sequence Specification  

---

## 1. SEQUENCE 1: INPATIENT ADMISSION & BED ALLOCATION

Traces an inpatient admission from UI selection to Django backend atomic bed allocation:

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Ward Clerk
    participant UI as IndoorOption.tsx
    participant API as hospitalApi.ts
    participant Server as Django REST Server
    participant AdmRepo as admission_repo
    participant BedRepo as bed_repo
    participant Disk as JSON Files

    Staff->>UI: Selects Patient (UHID-1001) & Bed (101)
    Staff->>UI: Clicks "Admit Patient"
    UI->>API: admissionApi.admitPatient(payload)
    API->>Server: POST /api/admissions/ (JSON Body)
    Server->>AdmRepo: create(validated_data)
    AdmRepo->>Disk: Writes new admission to admissions.json
    AdmRepo-->>Server: Admission Object (ADM-000001)
    Server-->>API: 201 Created {admission: {...}}
    
    API->>Server: POST /api/beds/101/allocate/
    Server->>BedRepo: allocate(bed_number, admission_id, uhid)
    BedRepo->>Disk: updates beds.json: status='Occupied', current_admission_id='ADM-000001'
    BedRepo-->>Server: Bed Object (Status=Occupied)
    Server-->>API: 200 OK {success: true, bed: {...}}
    
    API-->>UI: Resolves Promise with admission & bed records
    UI->>UI: Updates Inpatient Matrix View
    UI-->>Staff: Displays "Patient Admitted to Bed 101"
```

---

## 2. SEQUENCE 2: DR. VISIT & PROCEDURE LOGGING (CRUD)

Traces creating and updating an inpatient visiting fee:

```mermaid
sequenceDiagram
    autonumber
    actor Doc as Consulting Physician
    participant UI as DrVisitProcedure.tsx
    participant API as drVisitProcedureApi
    participant Server as Django REST Server
    participant Repo as dr_visit_procedure_repo
    participant Disk as dr_visits_procedures.json

    Doc->>UI: Selects Inpatient (ADM-000001)
    Doc->>UI: Enters Description: "Daily Consultant Round", Rate: 750, Qty: 1
    Doc->>UI: Clicks "Save Entry"
    UI->>API: createDrVisitProcedure(payload)
    API->>Server: POST /api/dr-visits-procedures/
    Server->>Repo: create(payload)
    Repo->>Repo: Computes Sequence ID "DVP-000024"
    Repo->>Disk: Atomic write to dr_visits_procedures.json
    Disk-->>Repo: Write confirmed
    Repo-->>Server: Created Item Object
    Server-->>API: 201 Created {success: true, item: {...}}
    API-->>UI: Normalized DrVisitProcedureRecord
    UI->>UI: Appends to table & updates Total Charges (Rs. 750.00)
    UI-->>Doc: Green Success Banner Displayed
```

---

## 3. SEQUENCE 3: INPATIENT BILL RECONCILIATION & DEPOSIT DEDUCTION

Traces the aggregation of all hospital charges against paid advance deposits:

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant UI as InpatientBill.tsx
    participant API as hospitalApi.ts / patientApi.ts
    participant Server as Django REST Server
    participant Disk as JSON Files

    Cashier->>UI: Opens /inpatient-bill?admId=ADM-000001
    UI->>API: admissionApi.getAdmissions({id: 'ADM-000001'})
    API->>Server: GET /api/admissions/ADM-000001/
    Server-->>UI: Admission record (Days stayed: 4, Rate: Rs. 1000/day)

    UI->>API: drVisitProcedureApi.getEntries({uhid: 'UHID-1001'})
    API->>Server: GET /api/dr-visits-procedures/?uhid=UHID-1001
    Server-->>UI: 3 Visits logged (Total: Rs. 2,250.00)

    UI->>API: depositApi.getDeposits({uhid: 'UHID-1001'})
    API->>Server: GET /api/deposits/?uhid=UHID-1001
    Server-->>UI: 1 Advance Deposit logged (Amount: Rs. 3,000.00)

    UI->>UI: Computes Gross: Bed (4000) + Visits (2250) = Rs. 6,250.00
    UI->>UI: Computes Net Due: Gross (6250) - Deposits (3000) = Rs. 3,250.00
    Cashier->>UI: Enters Payment Received (Rs. 3,250.00 via UPI)
    Cashier->>UI: Clicks "Finalize Bill"
    UI->>API: patientApi.createBill(invoicePayload)
    API->>Server: POST /api/bills/
    Server->>Disk: Appends bill record to bills.json
    Server-->>UI: 201 Created {bill: {...}}
    UI-->>Cashier: Displays Settled Invoice & Activates Print
```

---

## 4. SEQUENCE 4: 2D ECHOCARDIOGRAPHY REPORT FINALIZATION

Traces saving and locking a diagnostic cardiology ultrasound report:

```mermaid
sequenceDiagram
    autonumber
    actor Cardiologist
    participant UI as EchoReport.tsx
    participant API as echoReportApi.ts
    participant Server as Django REST Server
    participant Disk as echo_reports.json

    Cardiologist->>UI: Enters LVIDd (4.8), LVIDs (3.2), FS (33%), EF (62%)
    Cardiologist->>UI: Selects Normal Valves, Good LV Systolic Function
    Cardiologist->>UI: Clicks "Finalize Study"
    UI->>API: finalizeReport(reportId)
    API->>Server: POST /api/echo-reports/ECHO-0001/finalize/
    Server->>Disk: updates status='Finalized', finalized_at=timestamp
    Disk-->>Server: Confirmed write
    Server-->>API: 200 OK {success: true, report: {...}}
    API-->>UI: Report Object with status='Finalized'
    UI->>UI: Locks measurement input fields
    UI->>UI: Displays "Report Finalized & Verified" Badge
    Cardiologist->>UI: Clicks "Print PDF"
    UI-->>Cardiologist: Generates 2-Page Vector Cardiology PDF
```

