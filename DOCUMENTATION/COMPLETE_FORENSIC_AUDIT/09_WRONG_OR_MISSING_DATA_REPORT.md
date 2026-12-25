# FORENSIC AUDIT REPORT 09: WRONG OR MISSING DATA AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Discrepancies Between Backend JSON Storage and Frontend UI Display  

---

## 1. Executive Summary

This forensic report catalogs instances where the frontend UI either fails to display backend data, presents hardcoded placeholder text, renders data in incorrect columns, or exhibits state desynchronization with the persistent JSON records.

---

## 2. Catalog of Wrong or Missing Data Discrepancies

### 2.1 Hardcoded Placeholder Values in Indoor Option Header
- **Affected Module**: `IndoorOption.tsx` (`/indoor-option`)
- **Observed UI Display**:
  ```html
  <h1 className={styles.patientName}>--</h1>
  <div className={styles.patientDetails}>
    <span>IPD: --</span>
    <span>UHID: --</span>
    <span>--</span>
    <span>--</span>
  </div>
  ```
- **Expected Behavior**: If opened with a query parameter (e.g. `?id=UHID-1023` or `?ipd=IPD2627/1001`), the component should query `patientApi` or `admissionApi` and render the patient's full name, IPD number, UHID, age/gender, and bed assignment.
- **Root Cause**: `IndoorOption.tsx` does not read URL search parameters, does not import any API clients, and has static `--` strings hardcoded in JSX.

---

### 2.2 Desynchronized Bed Vacancy Status (SEMI-101)
- **Affected Modules**: `RoomStatus.tsx` (`/room-status`) and `BedMaster.tsx` (`/bed-master`)
- **Backend Condition**:
  - `backend/data/beds.json` reports Bed `SEMI-101` as `status: "Vacant"`, `current_patient_id: null`.
  - `backend/data/admissions.json` contains record `ADM-000003` (`UHID-1021`, Patient: `AutoTimer`) with `status: "Admitted"`, `bed_number: "SEMI-101"`.
- **Observed UI Display**:
  - In `RoomStatus.tsx`, Bed `SEMI-101` appears with conflicting indicators or permits duplicate assignment.
- **Impact**: Hospital staff cannot rely on the bed board for room availability without cross-checking the written admission register.

---

### 2.3 Deceptive Success Banner on Inpatient Bill Save
- **Affected Module**: `InpatientBill.tsx` (`/inpatient-bill`)
- **Observed UI Display**:
  - Clicking "Save Bill" triggers a green success notification:
    `"Bill 'IPD-BILL-2026-...' saved locally."`
- **Backend Reality**:
  - No data is saved to `backend/data/bills.json`.
  - No data is saved to browser `localStorage`.
- **Root Cause**: Catch block displays a fake success banner when `patientApi.createBill` throws a `TypeError`.

---

### 2.4 Title Redundancy in Doctor Name Formatting
- **Affected Modules**: `DoctorMaster.tsx`, `Billing.tsx`, `DrVisitProcedure.tsx`
- **Data Condition**:
  - In `doctors.json`, doctors are stored with `title: "Dr."` and `drName: "Nilesh Mahale"`.
  - In `dr_visits_procedures.json`, records store `doctor_name: "Dr. NILESH MAHALE"`.
- **Observed UI Display**:
  - Certain dropdown selectors prepend `Dr.` to names that already contain `Dr.`, resulting in UI labels such as:
    `"Dr. Dr. Nilesh Mahale"`.
- **Root Cause**: Concatenation logic in select components does not verify whether the doctor name string already begins with `"Dr."`.

