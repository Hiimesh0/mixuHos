# 08. Department Workflow Mapping

## 1. Patient Management (`VERIFIED`)
`Receptionist / Admin` → `/patient-registration` (`PatientRegistration.tsx`) → `POST /api/patients/` → assigns `UHID-####` → searchable in `/all-patient-history` (`AllPatientHistory.tsx`) & `/patient-past-info` (`PatientPastInfo.tsx`). Supports `Edit Record`, `Save & New`, barcode sticker PDF (`/sticker.pdf`), and referential `DELETE /api/patients/<id>/`.

## 2. Reception & OPD Appointments (`VERIFIED`)
`Receptionist / Doctor` → `/appointments` (`AppointmentsQueue.tsx`) → optional UHID lookup + Doctor input (`<datalist>` + manual entry) → `POST /api/appointments/` → issues sequential daily token `OPD-001` (`Scheduled`) → transitions `Scheduled → Checked-In → In-Consultation → Completed | Cancelled` (`PUT /api/appointments/<id>/`).

## 3. Doctor Consultation (`VERIFIED` / `PARTIAL` Rx link)
- `Doctor` → `/doctor-dashboard` (`DoctorDashboard.tsx`) loads today's appointments, admitted patients, and pending lab orders → advances queue status (`In-Consultation` / `Completed`) → opens `/patient-history`, `/investigation-ordered`, or `/echo-report`.
- **Gap (`PARTIAL`):** Prescriptions saved in `/patient-history` (`patient_visits.json`) are stored on visit records and do not automatically push a pending prescription order into `/pharmacy-dispensing` (`pharmacy_dispenses.json`).

## 4. Nursing (`VERIFIED`)
`Nurse` → `/nursing-station` (`NursingStation.tsx`) → selects admitted patient → logs `Vitals` (BP/Pulse/Temp/SpO2), `MAR` medication administration, or `Handover` notes (`POST /api/nursing-tasks/`) and marks `Due → Administered | Completed | Held`.

## 5. Pharmacy (`VERIFIED` dispensing / `PARTIAL` purchase & returns)
- `Pharmacist` → `/pharmacy-dispensing` (`PharmacyDispensing.tsx`) → selects patient & medicines from `/api/medicines/` → `POST /api/pharmacy/dispense/` → atomically validates stock, deducts `stockQty`, updates `availability`, and issues `DSP-YYYYMMDD-####`.
- **Gaps:** Separate Purchase Order, Supplier Master, Batch/FEFO expiry enforcement, and Pharmacy Return workflow endpoints are **NOT IMPLEMENTED** (`stockQty` is adjusted directly in Medicine Master `/medicine-master`).

## 6. Laboratory (`VERIFIED`)
`Doctor` orders via `/investigation-ordered` (`POST /api/investigations/`) → `Lab Technician` opens `/lab-queue` (`LabQueue.tsx`) → updates `sample_status` (`Pending → Sample Collected → Processing → Completed → Verified`) and saves structured parameter results (`PUT /api/investigations/<id>/`) → visible in `/all-patient-history`, `/patient-past-info`, and `/today-report-dashboard`.

## 7. Radiology / 2D Echo (`VERIFIED`)
`Doctor / Lab Technician` → `/echo-report` (`EchoReport.tsx`) → selects patient by UHID (`GET /api/patients/`), enters chamber/valve measurements & `Indication`, saves (`POST/PUT /api/echo-reports/`), prints (`echoReportPrintGenerator.ts`), or finalizes (`POST /api/echo-reports/<id>/finalize/`) which locks further edits.

## 8. Billing & Accounts (`VERIFIED`)
- **OPD Billing:** `/billing` (`Billing.tsx`) or Registration `Bill` modal → `POST /api/patients/<id>/bill/` → validates discount `<=` subtotal & non-negative payment → issues sequential invoice & ReportLab PDF (`/bill.pdf`).
- **Accounts & Operations:** `/accounts` (`AccountsDashboard.tsx`) queries `/api/accounts/summary|transactions|export/`; `/finance-operations` (`FinanceOperations.tsx`) handles Refund Requests (Cashier submits, Accountant/Admin `approve`s), Expenses, Cashier Shift Closing drawer variance, and TPA Claims.

## 9. Admission & Discharge (`VERIFIED`)
`Receptionist / Doctor / Nurse` → `/indoor-register` (`IndoorRegister.tsx`) → selects patient + vacant bed → `POST /api/admissions/` → creates `IPD-2026-####` (`admission_no == ipd_no`) and atomically locks bed as `Occupied` in `beds.json`. Ongoing IPD adds `/deposit-entry`, `/dr-visit-procedure`, `/ot-entry`, `/inpatient-bill`. On `/discharge-card` (`DischargeCard.tsx`) → `POST /api/discharges/` creates `DIS-2026-####`, marks admission `Discharged`, and calls `bed_repo.release_bed()` to set bed `Vacant`.
*(Note: Discharge does not programmatically hard-block if an inpatient bill still has an unpaid balance — billing clearance gate is **PARTIAL**).*

## 10. Administration (`VERIFIED`)
`Super Admin / Hospital Admin / IT Admin` → `/roles`, `/users`, `/demo-requests`, `/audit-logs`, `/system-health`, `/enterprise-p3` (Multi-Branch Directory, Blood Bank `Available → Reserved → Issued`, HL7 FHIR R4 Bundle export).
