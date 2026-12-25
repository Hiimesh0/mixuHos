# COMPREHENSIVE LIST OF FILES MODIFIED & CREATED

**Project**: Mixu Infosystem Hospital Management / EMR System  
**Audit Reference**: `DOCUMENTATION/COMPLETE_FORENSIC_AUDIT/`  
**Tracking Document**: `DOCUMENTATION/REMEDIATION/02_FILES_MODIFIED.md`  
**Date**: November 16, 2026  

---

## 1. Summary of Repository Modifications

- **Total Source Files Modified**: 25 files
- **Total New Files Created**: 5 files (`doctorUtils.ts`, 3 new JSON flat-file databases, 1 migration script)
- **Total JSON Flat-File Databases Updated**: 7 files
- **Total Documentation Deliverables Created**: 8 files

---

## 2. Detailed Breakdown by Architectural Layer

### 2.1 Backend Django Python Layer

#### 1. `backend/patients/bill_storage.py`
- **Location**: `backend/patients/bill_storage.py`
- **Purpose / Issue**: `ISSUE-P0-001` (Inpatient Bill Persistence)
- **Modifications**:
  - Implemented `save_bill(self, bill_data: Dict[str, Any]) -> Dict[str, Any]` with inter-process file locking (`self._lock`).
  - Implemented `generate_next_invoice_no()` to generate sequential invoice numbers (`OPD2627/6101` onward).
  - Implemented admission deduplication: if a bill for the specified `admission_id` already exists, it updates the existing record rather than creating a duplicate invoice.
  - Implemented complete arithmetic validation: recalculates `subtotal`, `discountAmount`, `netAmount`, `totalReceived`, `balanceDue`, and determines settlement `status` (`Settled` vs `Pending`).

#### 2. `backend/patients/views.py`
- **Location**: `backend/patients/views.py`
- **Purpose / Issue**: `ISSUE-P0-001` (Inpatient Bill Persistence)
- **Modifications**:
  - Extended `BillsListView` with a `post(self, request, *args, **kwargs)` method.
  - Validates incoming request payload, calls `self.bill_storage.save_bill(request.data)`.
  - Returns `HTTP 201 Created` with `{"success": True, "bill": saved_bill}` upon persistence, or `HTTP 400/500` with clear error messages.

#### 3. `backend/patients/echo_report_storage.py`
- **Location**: `backend/patients/echo_report_storage.py`
- **Purpose / Issue**: `ISSUE-P2-003` (Echo Quantitative Data Types)
- **Modifications**:
  - Added `@staticmethod def _parse_numeric(val: Any) -> Optional[float]` to extract numeric floats/integers and strip string unit suffixes (`%`, `mm`, `mmHg`).
  - Updated `create()` and `update()` methods to convert quantitative fields (`lvef`, `rvsp`, `septum`, `lvidd`, `pWall`, `lvids`) to numeric representations while keeping blank values as `None`.
  - Updated default sample records in `_ensure_storage()` to use numeric values (`62`, `24`, `9`, etc.).

#### 4. `backend/patients/repositories.py`
- **Location**: `backend/patients/repositories.py`
- **Purpose / Issue**: `ISSUE-P2-001` (Master Flat-File Persistence) & `ISSUE-P2-002` (Bed Sync)
- **Modifications**:
  - In `BedRepository`: updated `allocate_bed()` to guarantee `is_occupied: True` and `status: "Occupied"`; updated `release_bed()` to set `is_occupied: False` and `status: "Vacant"`.
  - Created `OPDChargeRepository` managing `backend/data/opd_charges.json`.
  - Created `OPDProfileRepository` managing `backend/data/opd_profiles.json`.
  - Created `VisitProcedureHeaderRepository` managing `backend/data/visit_procedure_headers.json`.
  - Exported thread-safe singleton instances: `opd_charge_repository`, `opd_profile_repository`, `visit_procedure_header_repository`.

#### 5. `backend/patients/domain_views.py`
- **Location**: `backend/patients/domain_views.py`
- **Purpose / Issue**: `ISSUE-P2-001` (Master Flat-File Persistence)
- **Modifications**:
  - Implemented `OPDChargeListCreateView` and `OPDChargeDetailView` supporting `GET`, `POST`, `PUT`, `DELETE`.
  - Implemented `OPDProfileListCreateView` and `OPDProfileDetailView` supporting `GET`, `POST`, `PUT`, `DELETE`.
  - Implemented `VisitProcedureHeaderListCreateView` and `VisitProcedureHeaderDetailView` supporting `GET`, `POST`, `PUT`, `DELETE`.

#### 6. `backend/patients/urls.py`
- **Location**: `backend/patients/urls.py`
- **Purpose / Issue**: `ISSUE-P2-001` (Master Endpoints Registration)
- **Modifications**:
  - Registered `/api/opd-charges/` and `/api/opd-charges/<str:pk>/` (with and without trailing slash).
  - Registered `/api/opd-profiles/` and `/api/opd-profiles/<str:pk>/` (with and without trailing slash).
  - Registered `/api/visit-procedure-headers/` and `/api/visit-procedure-headers/<str:pk>/` (with and without trailing slash).

#### 7. `backend/patients/tests.py`
- **Location**: `backend/patients/tests.py`
- **Purpose / Issue**: Verification & Test Suite Maintenance
- **Modifications**:
  - Updated Echo Report test assertions (lines 866, 898) to expect numeric `60` and `65` rather than `"60%"` and `"65%"`.
  - Updated `test_admission_and_discharge_lifecycle` (lines 1004, 1019, 1029, 1040) to use vacant bed `SEMI-102` so that Bed `SEMI-101` remains permanently occupied by `ADM-000003`.

---

### 2.2 Data Layer (`backend/data/`)

#### 8. `backend/data/bills.json`
- Persisted active Inpatient Bills created via `/inpatient-bill` with atomic integrity.

#### 9. `backend/data/beds.json`
- Reconciled Bed `SEMI-101` (`BED-0009`):
  - `status: "Occupied"`
  - `is_occupied: True`
  - `current_admission_id: "ADM-000003"`
  - `current_patient_id: "UHID-1021"`

#### 10. `backend/data/echo_reports.json`
- Transformed 72 measurement fields across 12 records (`lvef`, `rvsp`, `septum`, `lvidd`, `pWall`, `lvids`) from strings with unit suffixes into clean numeric floats/integers.

#### 11. `backend/data/ot_entries.json`
- Backfilled `doctor_id` foreign keys for 12/12 surgeons and anesthetists matching `DR-101` through `DR-112`.

#### 12. `backend/data/dr_visits_procedures.json`
- Backfilled `doctor_id` foreign keys for 11 matching consultant doctor rounds; preserved 11 historical strings with `doctor_id: null`.

#### 13. `backend/data/admissions.json`
- Backfilled `admitting_doctor_id` foreign keys for 11 matching admissions; preserved historical strings; cleaned temporary test admissions.

#### 14. `backend/data/patient_visits.json`
- Backfilled `doctor_id` foreign keys for 21 clinical visits; preserved historical string entries.

#### 15. `backend/data/opd_charges.json` *(NEW)*
- Created persistent envelope with 12 standard clinical OPD charges.

#### 16. `backend/data/opd_profiles.json` *(NEW)*
- Created persistent envelope with 5 comprehensive diagnostic profile panels and subtests.

#### 17. `backend/data/visit_procedure_headers.json` *(NEW)*
- Created persistent envelope with 8 inpatient visit and procedure header categories.

---

### 2.3 Frontend React TypeScript Layer

#### 18. `frontend/src/App.tsx`
- **Purpose / Issue**: `ISSUE-P1-001` & `ISSUE-P1-003` (Routing Repair)
- Remapped `/patient-history` to render `<PatientHistory />`.
- Retained `/patient-registration-list` for `<PatientRegistrationList />`.
- Added wildcard safety redirects for legacy routes (`/deposit` -> `/deposit-entry`, `/indoor-summary-chart` -> `/indoor-summary`, `/contacts` -> `/contact-list`).

#### 19. `frontend/src/utils/doctorUtils.ts` *(NEW)*
- **Purpose / Issue**: `ISSUE-P3-002` (Duplicate Doctor Prefixes)
- Implemented `formatDoctorName(title, name)` to eliminate `"Dr. Dr. ..."` duplications.
- Implemented `stripDoctorPrefix(name)` to extract clean doctor names.

#### 20. `frontend/src/api/patientApi.ts`
- **Purpose / Issue**: `ISSUE-P0-001` (Inpatient Bill API)
- Implemented `createBill(billData)` posting to `/api/bills/` with fallback and cache sync.

#### 21. `frontend/src/api/masterApi.ts`
- **Purpose / Issue**: `ISSUE-P2-001` (Master APIs)
- Exported typed interfaces `OPDChargeRecord`, `OPDProfileRecord`, `VisitProcedureHeaderRecord`.
- Implemented and exported `opdChargeApi`, `opdProfileApi`, `visitProcedureHeaderApi`.

#### 22. `frontend/src/api/echoReportApi.ts`
- **Purpose / Issue**: `ISSUE-P2-003` (Echo Quantitative Types)
- Updated `EchoReportRecord` measurement fields to accept `number | string`.

#### 23. `frontend/src/components/InpatientBill/InpatientBill.tsx`
- **Purpose / Issue**: `ISSUE-P0-001` & `ISSUE-P1-003`
- Wired `handleSaveBill` to `patientApi.createBill()`, added red error toast and green confirmation toast, disabled button while saving, corrected navigation link to `/indoor-summary`.

#### 24. `frontend/src/components/PatientHistory/PatientHistory.tsx`
- **Purpose / Issue**: `ISSUE-P1-001`
- Added search param readers for `?id=` and `?uhid=`, auto-selecting matching patient and rendering clinical consultation timeline.

#### 25. `frontend/src/components/IndoorOption/IndoorOption.tsx`
- **Purpose / Issue**: `ISSUE-P1-002` (Indoor Option Hub)
- Completely rebuilt component: loads active admissions, renders dynamic header with patient avatar and interactive switcher dropdown, attaches functional click handlers to all 20 action cards forwarding patient context params.

#### 26. `frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx`
- **Purpose / Issue**: `ISSUE-P1-003`
- Corrected route from `/deposit` to `/deposit-entry`.

#### 27. `frontend/src/components/InpatientReceipt/InpatientReceipt.tsx`
- **Purpose / Issue**: `ISSUE-P1-003`
- Corrected route from `/indoor-summary-chart` to `/indoor-summary`.

#### 28. `frontend/src/components/IntercommDisplay/IntercommDisplay.tsx`
- **Purpose / Issue**: `ISSUE-P1-003`
- Corrected route from `/contacts` to `/contact-list`.

#### 29. `frontend/src/components/OPDChargesMaster/OPDChargesMaster.tsx`
- **Purpose / Issue**: `ISSUE-P2-001`
- Connected to `opdChargeApi.getAll()`, `create()`, `update()`, and `delete()`.

#### 30. `frontend/src/components/OPDChargesProfile/OPDChargesProfile.tsx`
- **Purpose / Issue**: `ISSUE-P2-001`
- Connected to `opdProfileApi.getAll()`, `create()`, `update()`, and `delete()`.

#### 31. `frontend/src/components/VisitProcedureHeaderMaster/VisitProcedureHeaderMaster.tsx`
- **Purpose / Issue**: `ISSUE-P2-001`
- Connected to `visitProcedureHeaderApi.getAll()`, `create()`, `update()`, and `delete()`.

#### 32. `frontend/src/components/EchoReport/EchoReport.tsx`
- **Purpose / Issue**: `ISSUE-P2-003`
- Added visual unit decorations (`%`, `mmHg`, `mm`) next to clean numeric inputs.

#### 33. `frontend/src/utils/echoReportPrintGenerator.ts`
- **Purpose / Issue**: `ISSUE-P2-003`
- Updated PDF and HTML print generation to format numeric measurements with clean unit strings.

#### 34. `frontend/src/components/Billing/Billing.tsx`
- **Purpose / Issue**: `ISSUE-P3-001` & `ISSUE-P3-002`
- Connected inert OTP button to modal dialog; applied `formatDoctorName` across doctor list.

#### 35. `frontend/src/components/Billing/Billing.module.css`
- **Purpose / Issue**: `ISSUE-P3-001`
- Added modal overlay and dialog styling.

#### 36. `frontend/src/components/DoctorMaster/DoctorMaster.tsx`
- **Purpose / Issue**: `ISSUE-P3-002`
- Applied `formatDoctorName` to avoid `"Dr. Dr. ..."` rendering.

#### 37. `frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx`
- **Purpose / Issue**: `ISSUE-P3-002` & Method Resolution Fix
- Added `useSearchParams` to auto-select inpatient context when navigating from Indoor Option hub.
- Applied `formatDoctorName` to doctor selector dropdown.
- Updated table row and charge calculation bindings to display all 22 historical and new records.

#### 38. `frontend/src/components/PatientRegistration/PatientRegistration.tsx`
- **Purpose / Issue**: `ISSUE-P3-002`
- Applied `formatDoctorName` when building dynamic doctor list.

#### 39. `frontend/src/api/hospitalApi.ts`
- **Purpose / Issue**: Doctor Visits & Procedures Method Aliasing & Normalization
- Added `getDrVisitProcedures()` and `createDrVisitProcedure()` aliases to `drVisitProcedureApi`.
- Implemented `normalizeDrVisitProcedure` ensuring bidirectional field compatibility between backend JSON schema (`visit_date`, `procedure_title`, `charges`, `notes`) and frontend display attributes (`entry_date`, `head_description`, `rate`, `amount`, `remark`).
- Added `deleteEntry()` method.

