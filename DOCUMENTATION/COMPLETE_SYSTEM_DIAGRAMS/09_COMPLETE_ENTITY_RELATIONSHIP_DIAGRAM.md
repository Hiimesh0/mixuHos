# MIXU INFOSYSTEM — COMPLETE ENTITY RELATIONSHIP DIAGRAM (ERD)

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `ERD-SCHEMA-09`  
**Status:** Forensic Relational Database Schema Model  

---

## 1. COMPREHENSIVE MERMAID ENTITY RELATIONSHIP DIAGRAM

The following schema maps all 18 primary domain entities, their primary keys, foreign key references, and relational cardinalities extracted from the JSON storage files:

```mermaid
erDiagram
    PATIENT ||--o{ PATIENT_VISIT : "attends (1:N)"
    PATIENT ||--o{ ADMISSION : "is admitted (1:N)"
    PATIENT ||--o{ BILL : "is billed (1:N)"
    PATIENT ||--o{ DEPOSIT : "makes deposits (1:N)"
    PATIENT ||--o{ INVESTIGATION : "orders tests (1:N)"
    PATIENT ||--o{ ECHO_REPORT : "undergoes echo (1:N)"
    PATIENT ||--o{ CERTIFICATE : "receives (1:N)"

    DOCTOR ||--o{ PATIENT_VISIT : "conducts (1:N)"
    DOCTOR ||--o{ DR_VISIT_PROCEDURE : "performs round (1:N)"
    DOCTOR ||--o{ ADMISSION : "admitting doctor (1:N)"
    DOCTOR ||--o{ OT_ENTRY : "lead surgeon (1:N)"
    DOCTOR ||--o{ ECHO_REPORT : "interprets (1:N)"

    ADMISSION ||--o{ DR_VISIT_PROCEDURE : "logs rounds (1:N)"
    ADMISSION ||--o{ OT_ENTRY : "undergoes surgeries (1:N)"
    ADMISSION ||--o{ DEPOSIT : "collects advances (1:N)"
    ADMISSION ||--o| DISCHARGE : "culminates in (1:1)"
    ADMISSION }o--|| BED : "occupies bed (N:1)"

    ROOM_TYPE ||--o{ BED : "categorizes (1:N)"
    DEPARTMENT ||--o{ DOCTOR : "employs (1:N)"

    BILL ||--o{ BILL_ITEM : "contains items (1:N)"
    PATIENT_VISIT ||--o{ PRESCRIPTION_ITEM : "prescribes (1:N)"
    MEDICINE ||--o{ PRESCRIPTION_ITEM : "dispenses (1:N)"

    PATIENT {
        string id PK "PAT-000001"
        string uhid UK "UHID-1001"
        string category "General | Cash | TPA | Staff"
        string firstName "Patient First Name"
        string middleName "Middle Name"
        string lastName "Last Name"
        int age "Patient Age"
        string gender "Male | Female | Other"
        string mobile "10-digit mobile number"
        string address "Residential address"
        string city "City or district"
        string createdAt "ISO timestamp"
    }

    DOCTOR {
        string id PK "DOC-000001"
        string drName "Full Doctor Name"
        string title "Dr. | Mr. | Mrs."
        string speciality "Cardiology | Physician"
        string department "General Medicine"
        string mobileNo "Contact number"
        float consultationFee "OPD Visit Charge"
        boolean isActive "Active flag"
    }

    ADMISSION {
        string id PK "ADM-000001"
        string ipd_no UK "IPD-2026-0001"
        string patient_id FK "References PATIENT.id"
        string uhid FK "References PATIENT.uhid"
        string admission_date "YYYY-MM-DD"
        string bed_number FK "References BED.bed_number"
        string room_type "General | Semi-Private | Deluxe"
        string admitting_doctor "Doctor Name string"
        string status "Admitted | Discharged | Transferred"
    }

    BED {
        string id PK "BED-000001"
        string bed_number UK "101 | 201 | ICU-01"
        string ward_name "General Ward | Deluxe Ward"
        string room_type_id FK "References ROOM_TYPE.id"
        string status "Vacant | Occupied | Cleaning | Maintenance"
        string current_admission_id FK "References ADMISSION.id"
        float daily_rate "Bed charge per day"
        boolean is_active "Active flag"
    }

    ROOM_TYPE {
        string id PK "RT-0001"
        string name "General | Semi-Private | Deluxe"
        string code "GEN | SEMI | DLX | ICU"
        float daily_rate "Standard rate per day"
        string ac_type "AC | Non-AC"
        int total_beds "Total bed capacity"
    }

    DR_VISIT_PROCEDURE {
        string id PK "DVP-000001"
        string admission_id FK "References ADMISSION.id"
        string ipd_no "IPD number"
        string uhid FK "References PATIENT.uhid"
        string entry_date "YYYY-MM-DD"
        string entry_type "Doctor Visit | Procedure | Nursing"
        string doctor_name "Doctor Name string"
        string head_description "Consultant Round | Bedside Dressing"
        float rate "Charge rate"
        int quantity "Count"
        float amount "rate * quantity"
        string remark "Clinical notes"
    }

    BILL {
        string id PK "BILL-000001"
        string patientId FK "References PATIENT.id"
        string uhid FK "References PATIENT.uhid"
        string invoiceNo UK "INV-2026-0001"
        string billDate "YYYY-MM-DD"
        float grossAmount "Gross charges sum"
        float discount "Discount amount"
        float netAmount "Net payable"
        string paymentStatus "Paid | Pending | Partial"
    }

    DEPOSIT {
        string id PK "DEP-000001"
        string receipt_no UK "RCP-000001"
        string admission_id FK "References ADMISSION.id"
        string uhid FK "References PATIENT.uhid"
        float amount "Deposit amount"
        string payment_mode "Cash | UPI | Card"
        string deposit_date "YYYY-MM-DD"
    }

    DISCHARGE {
        string id PK "DIS-000001"
        string discharge_no UK "DISCH-2026-0001"
        string admission_id FK "References ADMISSION.id"
        string final_diagnosis "Clinical summary"
        string condition_on_discharge "Recovered | Improved | LAMA"
        string discharge_date "YYYY-MM-DD"
    }

    ECHO_REPORT {
        string id PK "ECHO-000001"
        string uhid FK "References PATIENT.uhid"
        string patientName "Snapshot patient name"
        string reportDate "YYYY-MM-DD"
        float lvidd "LVIDd in cm"
        float lvids "LVIDs in cm"
        float ejectionFraction "EF percentage"
        string status "Draft | Finalized"
    }

    INVESTIGATION {
        string id PK "INV-000001"
        string order_no UK "ORD-2026-0001"
        string patient_id FK "References PATIENT.id"
        string uhid FK "References PATIENT.uhid"
        string test_name "CBC | Lipid Profile | ECG"
        string category "Pathology | Radiology"
        string status "Ordered | In Progress | Completed"
    }

    CERTIFICATE {
        string id PK "CERT-000001"
        string certificate_type "Medical | Death | MLC"
        string uhid FK "References PATIENT.uhid"
        string diagnosis "Clinical findings"
        string issue_date "YYYY-MM-DD"
    }

    OT_ENTRY {
        string id PK "OT-000001"
        string admission_id FK "References ADMISSION.id"
        string surgery_date "YYYY-MM-DD"
        string procedure_name "Appendectomy | Cholecystectomy"
        string lead_surgeon "Doctor name"
        float charges "Operation charges"
    }

    MEDICINE {
        string id PK "MED-000001"
        string brandName "Commercial brand"
        string genericName "Pharmacological salt"
        string dosageForm "Tablet | Syrup | Injection"
        string strength "500 mg | 100 ml"
        float sellingPrice "Unit price"
    }

    DEPARTMENT {
        string id PK "DEP-0001"
        string code "MED | SURG | ORTHO | CARD"
        string name "Cardiology | General Medicine"
        string head_doctor "Head physician"
    }
```

---

## 2. RELATIONAL INTEGRITY & SCHEMA OBSERVATIONS

1. **Dual Key Referencing (ID vs UHID)**:
   - Several clinical records reference both `patient_id` (`PAT-000001`) and `uhid` (`UHID-1001`). 
   - `UHID` acts as a unique clinical natural key, while `id` functions as a surrogate primary key.
2. **Snapshot vs Dynamic Doctor Names**:
   - In `dr_visits_procedures.json` and `admissions.json`, doctors are frequently referenced by string names (`doctor_name: "Dr. Nilesh Mahale"`) alongside optional foreign keys `doctor_id`. This retains historical audit fidelity if a doctor updates their profile name in `DoctorMaster`.
3. **Orphan Prevention in JSON Repositories**:
   - `BaseJSONRepository` in `backend/patients/repositories.py` enforces foreign key checks before record creation, ensuring that creating an admission with a non-existent `bed_number` or `uhid` raises a `ValidationError` rather than generating orphan data.
4. **Future MySQL Schema Compatibility**:
   - All entity schemas use standard SQL-compatible column types (`VARCHAR`, `INT`, `DECIMAL(10,2)`, `DATE`, `DATETIME`, `BOOLEAN`). Migration to a relational MySQL/PostgreSQL schema requires zero entity restructuring.

