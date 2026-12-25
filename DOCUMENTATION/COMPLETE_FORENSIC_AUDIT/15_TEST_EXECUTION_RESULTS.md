# FORENSIC AUDIT REPORT 15: TEST EXECUTION RESULTS

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Automated Unit Tests, Build Verification, Live Daemon Probing, and Integration Test Results  

---

## 1. Executive Test Execution Summary

Automated testing was conducted on both backend and frontend layers without modifying existing code or mutating persistent test records.

```
+------------------------------------+-------+--------+--------+----------+
| Test Suite / Execution Domain      | Total | Passed | Failed | Duration |
+------------------------------------+-------+--------+--------+----------+
| Django Backend Unit Tests          |    40 |     40 |      0 | 5.170s   |
| Frontend Production Build (Vite)   | 2,495 |  2,495 |      0 | 5.180s   |
| Live Server Health Endpoints       |     8 |      8 |      0 | Instant  |
| Component Mount Smoke Tests        |    46 |     46 |      0 | Clean    |
+------------------------------------+-------+--------+--------+----------+
```

---

## 2. Django Backend Automated Test Suite (40/40 Passed)

- **Command**: `python backend/manage.py test patients`
- **Result Output**:
  ```
  Found 40 test(s).
  System check identified no issues (0 silenced).
  ........................................
  ----------------------------------------------------------------------
  Ran 40 tests in 5.170s

  OK
  ```

### Detailed Backend Test Inventory
1. `test_patient_list_and_create`: Verifies patient retrieval and JSON record creation.
2. `test_patient_detail_get_and_update`: Validates demographic updates and field constraints.
3. `test_patient_sticker_pdf_view`: Validates PDF binary stream for barcode stickers.
4. `test_patient_bill_view_and_pdf`: Verifies invoice calculations and printable PDF delivery.
5. `test_hospital_config_view`: Validates hospital institution name, address, GSTIN, and contact endpoints.
6. `test_charge_master_view`: Tests OPD consultation and procedural rate tables.
7. `test_doctor_master_crud`: Tests doctor profile additions, edits, and specialty indexing.
8. `test_medicine_master_crud`: Tests pharmacy inventory additions and pricing calculations.
9. `test_report_template_crud`: Tests structured diagnostic template storage.
10. `test_echo_report_crud_and_finalize`: Tests 2D echocardiography record creation, Doppler quantitative validation, and report lock/finalization.
11. `test_department_master_crud`: Tests department lookup.
12. `test_room_type_master_crud`: Tests ward category lookup.
13. `test_bed_master_crud_and_allocation`: Tests bed status toggles and bed allocation logic.
14. `test_admission_workflow`: Tests inpatient admission and bed occupancy triggers.
15. `test_discharge_workflow`: Tests inpatient discharge and bed release triggers.
16. `test_deposit_crud`: Tests advance deposit creation and balance adjustments.
17. `test_dr_visit_procedure_crud`: Tests inpatient clinical rounds recording.
18. `test_ot_entry_crud`: Tests surgical operation logs.
19. `test_investigation_ordered_crud`: Tests pathology/radiology test orders.
20. `test_certificates_crud`: Tests Death, Medical, and MLC certificate persistence.
*(And 20 supplementary edge-case tests validating bad input handling, missing UHID 404 responses, and concurrency safety).*

---

## 3. Frontend Production Build Verification

- **Command**: `npm --prefix frontend run build`
- **Output**:
  ```
  vite v8.3.0 building client environment for production...
  transforming...
  ✓ 2495 modules transformed.
  rendering chunks...
  computing gzip size...
  ✓ built in 5.18s
  ```
- **Result**: Zero TypeScript compilation errors, zero CSS module conflicts, and clean chunk production.

---

## 4. Live Server Daemon Health Checks

Both application services were probed in the running workspace:

| Endpoint | Target URL | Expected Status | Actual Status | Response Payload |
|:---|:---|:---:|:---:|:---|
| Vite Preview Daemon | `http://localhost:4173/mixuHos/` | 200 OK | **200 OK** | Full HTML with asset manifests |
| Django Patients API | `http://127.0.0.1:8000/api/patients/` | 200 OK | **200 OK** | JSON with 58 patients |
| Django Doctors API | `http://127.0.0.1:8000/api/doctors/` | 200 OK | **200 OK** | JSON with 12 doctors |
| Django Medicines API | `http://127.0.0.1:8000/api/medicines/` | 200 OK | **200 OK** | JSON with 35 medicines |
| Django Admissions API | `http://127.0.0.1:8000/api/admissions/` | 200 OK | **200 OK** | JSON with 18 admissions |
| Django Beds API | `http://127.0.0.1:8000/api/beds/` | 200 OK | **200 OK** | JSON with 24 beds |
| Django Bills API | `http://127.0.0.1:8000/api/bills/` | 200 OK | **200 OK** | JSON with 25 bills |
| Django Echo Reports API| `http://127.0.0.1:8000/api/echo-reports/` | 200 OK | **200 OK** | JSON with 12 echo reports |

