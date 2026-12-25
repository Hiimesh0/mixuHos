# DFD SOURCE DATA: JSON DATA STORE INVENTORY

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Storage Path:** `backend/data/*.json`  
**Document Code:** `DFD-SRC-10`  

---

## 1. PERSISTENT JSON STORES CATALOG (28 FILES)

This catalog specifies every JSON data store backing the application, its root structure, entity keys, and read/write access modules:

| Filename | Storage Root Structure | Record Count | Primary Key | Foreign Key References | Accessing Modules (Read/Write) | Backend Repositories |
|:---|:---|:---:|:---|:---|:---|:---|
| `patients.json` | `{ "patients": [...] }` | 58 | `id`, `uhid` | None | PatientRegistration (RW), PatientList (R), Billing (R) | `patient_repo` |
| `admissions.json` | `{ "admissions": [...] }` | 25 | `id`, `ipd_no` | `patient_id`, `uhid`, `bed_number` | IndoorOption (RW), InpatientBill (R), SummaryChart (R) | `admission_repo` |
| `beds.json` | `{ "beds": [...] }` | 24 | `id`, `bed_number`| `room_type_id`, `current_admission_id` | BedMaster (RW), IndoorOption (RW), RoomStatus (R) | `bed_repo` |
| `room_types.json` | `{ "room_types": [...] }` | 5 | `id`, `code` | None | RoomTypeMaster (RW), BedMaster (R), InpatientBill (R) | `room_type_repo` |
| `dr_visits_procedures.json`| `{ "entries": [...] }` | 22 | `id` | `admission_id`, `uhid`, `doctor_id` | DrVisitProcedure (RW), InpatientBill (R) | `dr_visit_procedure_repo` |
| `bills.json` | `{ "bills": [...] }` | 26 | `id`, `invoiceNo` | `patientId`, `uhid`, `admissionId` | Billing (RW), InpatientBill (RW), Dashboard (R) | `bills_repo` |
| `deposits.json` | `{ "deposits": [...] }` | 18 | `id`, `receipt_no`| `admission_id`, `uhid`, `patient_id` | DepositEntry (RW), InpatientReceipt (R), Bill (R) | `deposit_repo` |
| `discharges.json` | `{ "discharges": [...] }` | 23 | `id`, `discharge_no`| `admission_id`, `patient_id`, `uhid` | DischargeCard (RW), IndoorOption (R), PastInfo (R) | `discharge_repo` |
| `doctors.json` | `{ "doctors": [...] }` | 12 | `id` | None | DoctorMaster (RW), DrVisitProcedure (R), History (R) | `doctor_repo` |
| `medicines.json` | `{ "medicines": [...] }` | 35 | `id` | None | MedicineMaster (RW), PatientHistory (R) | `medicine_repo` |
| `echo_reports.json` | `{ "echo_reports": [...] }`| 12 | `id` | `uhid` | EchoReport (RW) | `echo_report_repo` |
| `investigations.json` | `{ "investigations": [...] }`| 41 | `id`, `order_no` | `patient_id`, `uhid` | InvestigationOrdered (RW), PatientHistory (R) | `investigation_repo` |
| `ot_entries.json` | `{ "entries": [...] }` | 12 | `id`, `ot_no` | `admission_id`, `uhid`, `lead_surgeon` | OtEntry (RW), InpatientBill (R) | `ot_repo` |
| `certificates.json` | `{ "certificates": [...] }` | 31 | `id` | `uhid`, `patient_id` | Medical/Death/MLC Certificates (RW) | `certificate_repo` |
| `departments.json` | `{ "departments": [...] }` | 28 | `id`, `code` | `head_doctor` | DepartmentMaster (RW), DoctorMaster (R) | `department_repo` |
| `opd_charges.json` | `{ "charges": [...] }` | 12 | `id` | None | OPDChargesMaster (RW), Billing (R) | `opd_charge_repo` |
| `opd_profiles.json` | `{ "profiles": [...] }` | 5 | `id` | None | OPDChargesProfile (RW), Billing (R) | `opd_profile_repo` |
| `patient_visits.json`| `{ "visits": [...] }` | 51 | `id`, `visit_no` | `patient_id`, `uhid`, `doctor_id` | PatientHistory (RW), ClinicalNotes (RW) | `patient_visit_repo` |
| `insurance_companies.json`| `{ "insurance_companies": [...] }`| 5 | `id`, `code` | None | InsuranceCompanyMaster (RW), IndoorOption (R) | `insurance_repo` |
| `operation_groups.json`| `{ "operation_groups": [...] }`| 5 | `id`, `code` | None | OperationGroupMaster (RW), OtEntry (R) | `operation_group_repo` |
| `report_templates.json`| `{ "templates": [...] }` | 5 | `id` | None | ReportTemplate (RW), PatientHistory (R) | `report_template_repo` |
| `short_forms.json` | `{ "short_forms": [...] }` | 8 | `id`, `abbreviation`| None | ShortFormMaster (RW), PatientHistory (R) | `short_form_repo` |
| `visiting_types.json`| `{ "visiting_types": [...] }`| 5 | `id` | None | VisitingTypeMaster (RW), DrVisitProcedure (R) | `visiting_type_repo` |
| `visit_procedure_headers.json`| `{ "headers": [...] }` | 8 | `id` | None | VisitProcedureHeaderMaster (RW), DVP (R) | `visit_header_repo` |
| `advices.json` | `{ "advices": [...] }` | 4 | `id` | None | AdviceMaster (RW), PatientHistory (R) | `advice_repo` |
| `contacts.json` | `{ "contacts": [...] }` | 6 | `id` | None | ContactList (RW), IntercommDisplay (R) | `contact_repo` |
| `prescription_templates.json`| `{ "templates": [...] }`| 2 | `id` | None | StandardPrescriptionMaster (RW), History (R) | `prescription_template_repo` |
| `charge_master.json` | `{ "charges": [...] }` | 8 | `id` | None | Legacy ChargeMaster (R) | `charge_master` |

---

## 2. SYNTHETIC ANONYMIZED RECORD EXAMPLES

### `patients.json` Record Structure:
```json
{
  "id": "PAT-000001",
  "uhid": "UHID-1001",
  "category": "General",
  "title": "Mr.",
  "firstName": "Ramesh",
  "middleName": "K",
  "lastName": "Patel",
  "age": 45,
  "gender": "Male",
  "mobile": "9876543210",
  "address": "Station Road",
  "city": "Surat",
  "createdAt": "2026-11-16T10:00:00.000Z"
}
```

### `dr_visits_procedures.json` Record Structure:
```json
{
  "id": "DVP-000001",
  "admission_id": "ADM-000001",
  "ipd_no": "IPD-2026-0001",
  "patient_id": "UHID-1001",
  "uhid": "UHID-1001",
  "patient_name": "Ramesh Patel",
  "entry_type": "Doctor Visit",
  "entry_date": "2026-11-16",
  "doctor_name": "Dr. Nilesh Mahale",
  "doctor_id": "DOC-000001",
  "head_description": "Daily Consultant Round & Patient Review",
  "rate": 750,
  "quantity": 1,
  "amount": 750,
  "bed_number": "101",
  "ward_name": "General Ward",
  "remark": "Stable vitals",
  "created_at": "2026-11-16T11:00:00.000Z"
}
```

