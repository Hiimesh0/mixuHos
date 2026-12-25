# DFD SOURCE DATA: COMPLETE API ENDPOINT INVENTORY

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Backend Port:** `http://127.0.0.1:8000/api/`  
**Document Code:** `DFD-SRC-09`  

---

## 1. BACKEND REST API ENDPOINT CATALOG

All endpoints in `backend/patients/urls.py` support dual trailing slashes (both `/path/` and `/path` without slash). The major functional endpoints are catalogued below:

| HTTP Method | Endpoint Path | View Class | Request Body / Query Params | Response Structure | Status |
|:---|:---|:---|:---|:---|:---:|
| `GET` | `/api/patients/` | `PatientListCreateView` | `?search=`, `?page=`, `?limit=` | `{ success: true, count: N, patients: [...] }` | 200 |
| `POST` | `/api/patients/` | `PatientListCreateView` | Patient demographic JSON | `{ success: true, patient: {...} }` | 201 |
| `GET` | `/api/patients/<id>/` | `PatientDetailView` | None | `{ success: true, patient: {...} }` | 200 |
| `PUT` | `/api/patients/<id>/` | `PatientDetailView` | Updated demographic JSON | `{ success: true, patient: {...} }` | 200 |
| `DELETE` | `/api/patients/<id>/` | `PatientDetailView` | None | `{ success: true, message: "Deleted" }` | 200 |
| `GET` | `/api/patients/<uhid>/visits/` | `PatientVisitsView` | None | `{ success: true, visits: [...] }` | 200 |
| `POST` | `/api/patients/<uhid>/visits/` | `PatientVisitsView` | Visit consultation JSON | `{ success: true, visit: {...} }` | 201 |
| `GET` | `/api/patients/<id>/sticker.pdf` | `PatientStickerPdfView` | None | Binary PDF Stream (`application/pdf`) | 200 |
| `GET` | `/api/patients/<id>/bill.pdf` | `PatientBillPdfView` | None | Binary PDF Stream (`application/pdf`) | 200 |
| `GET` | `/api/hospital/config/` | `HospitalConfigView` | None | `{ name: "Mixu Hospital", ... }` | 200 |
| `GET` | `/api/admissions/` | `AdmissionListCreateView` | `?search=`, `?status=Admitted` | `{ success: true, admissions: [...] }` | 200 |
| `POST` | `/api/admissions/` | `AdmissionListCreateView` | Admission payload JSON | `{ success: true, admission: {...} }` | 201 |
| `GET` | `/api/admissions/<id>/` | `AdmissionDetailView` | None | `{ success: true, item: {...} }` | 200 |
| `PUT` | `/api/admissions/<id>/` | `AdmissionDetailView` | Updated admission JSON | `{ success: true, item: {...} }` | 200 |
| `GET` | `/api/beds/` | `BedListCreateView` | `?ward=`, `?status=` | `{ success: true, beds: [...] }` | 200 |
| `POST` | `/api/beds/` | `BedListCreateView` | Bed JSON payload | `{ success: true, item: {...} }` | 201 |
| `POST` | `/api/beds/<bed>/allocate/` | `BedAllocateView` | `{ admission_id, uhid }` | `{ success: true, bed: {...} }` | 200 |
| `POST` | `/api/beds/<bed>/release/` | `BedReleaseView` | None | `{ success: true, bed: {...} }` | 200 |
| `GET` | `/api/room-types/` | `RoomTypeListCreateView` | None | `{ success: true, items: [...] }` | 200 |
| `POST` | `/api/room-types/` | `RoomTypeListCreateView` | Room type JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/dr-visits-procedures/` | `DrVisitProcedureListCreateView` | `?search=`, `?uhid=` | `{ success: true, entries: [...] }` | 200 |
| `POST` | `/api/dr-visits-procedures/` | `DrVisitProcedureListCreateView` | Visit/Procedure JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/dr-visits-procedures/<id>/`| `DrVisitProcedureDetailView` | None | `{ success: true, item: {...} }` | 200 |
| `PUT` | `/api/dr-visits-procedures/<id>/`| `DrVisitProcedureDetailView` | Updated entry JSON | `{ success: true, item: {...} }` | 200 |
| `DELETE` | `/api/dr-visits-procedures/<id>/`| `DrVisitProcedureDetailView` | `?hard=true` | `{ success: true, message: "Deleted" }` | 200 |
| `GET` | `/api/deposits/` | `DepositListCreateView` | `?search=`, `?uhid=` | `{ success: true, deposits: [...] }` | 200 |
| `POST` | `/api/deposits/` | `DepositListCreateView` | Deposit JSON payload | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/discharges/` | `DischargeListCreateView` | `?search=`, `?admId=` | `{ success: true, discharges: [...] }` | 200 |
| `POST` | `/api/discharges/` | `DischargeListCreateView` | Discharge summary JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/bills/` | `BillsListView` | `?patientId=`, `?uhid=` | `{ success: true, bills: [...] }` | 200 |
| `POST` | `/api/bills/` | `BillsListView` | Final invoice JSON | `{ success: true, bill: {...} }` | 201 |
| `GET` | `/api/doctors/` | `DoctorListCreateView` | `?search=`, `?active_only=true`| `{ success: true, doctors: [...] }` | 200 |
| `POST` | `/api/doctors/` | `DoctorListCreateView` | Doctor profile JSON | `{ success: true, doctor: {...} }` | 201 |
| `PUT` | `/api/doctors/<id>/` | `DoctorDetailView` | Updated doctor profile | `{ success: true, doctor: {...} }` | 200 |
| `DELETE` | `/api/doctors/<id>/` | `DoctorDetailView` | `?force=true` | `{ success: true, message: "Deleted" }` | 200 |
| `GET` | `/api/medicines/` | `MedicineListCreateView` | `?search=`, `?group=` | `{ success: true, medicines: [...] }` | 200 |
| `POST` | `/api/medicines/` | `MedicineListCreateView` | Medicine JSON payload | `{ success: true, medicine: {...} }` | 201 |
| `GET` | `/api/echo-reports/` | `EchoReportListCreateView`| `?uhid=` | `{ success: true, echo_reports: [...] }` | 200 |
| `POST` | `/api/echo-reports/` | `EchoReportListCreateView`| Echo study measurements | `{ success: true, report: {...} }` | 201 |
| `POST` | `/api/echo-reports/<id>/finalize/`| `EchoReportFinalizeView` | None | `{ success: true, report: {...} }` | 200 |
| `GET` | `/api/ot-entries/` | `OtEntryListCreateView` | `?admission_id=` | `{ success: true, entries: [...] }` | 200 |
| `POST` | `/api/ot-entries/` | `OtEntryListCreateView` | Surgery JSON payload | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/investigations/` | `InvestigationListCreateView` | `?uhid=` | `{ success: true, investigations: [...] }`| 200 |
| `POST` | `/api/investigations/` | `InvestigationListCreateView` | Lab order JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/certificates/` | `CertificateListCreateView` | `?type=`, `?uhid=` | `{ success: true, certificates: [...] }` | 200 |
| `POST` | `/api/certificates/` | `CertificateListCreateView` | Certificate JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/opd-charges/` | `OPDChargeListCreateView` | None | `{ success: true, charges: [...] }` | 200 |
| `POST` | `/api/opd-charges/` | `OPDChargeListCreateView` | OPD charge head JSON | `{ success: true, item: {...} }` | 201 |
| `GET` | `/api/opd-profiles/` | `OPDProfileListCreateView`| None | `{ success: true, profiles: [...] }` | 200 |
| `POST` | `/api/opd-profiles/` | `OPDProfileListCreateView`| Bundled package JSON | `{ success: true, item: {...} }` | 201 |

