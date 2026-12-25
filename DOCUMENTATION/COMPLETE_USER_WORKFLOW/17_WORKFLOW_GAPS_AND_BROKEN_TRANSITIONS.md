# 17 — WORKFLOW GAPS, BROKEN TRANSITIONS & UNIMPLEMENTED FEATURES

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Forensic Audit of Navigation Dead-Ends, Context Loss, Unimplemented UI Elements & Operational Friction Points  
**Constraint**: **STRICTLY AUDIT ONLY — NO CODE MODIFICATIONS APPLIED**  
**Status**: **Authoritative Gap Analysis**

---

## 1. Classification Methodology

To provide clear operational clarity for hospital administrators and developers, every identified workflow gap is categorized into one of four verified operational states:

1. <span style="color:#16a34a; font-weight:bold;">[VERIFIED WORKING]</span>: Workflow functions end-to-end as intended without breaking context.
2. <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>: Feature executes successfully, but requires manual workarounds, loses patient context, or lacks confirmation.
3. <span style="color:#dc2626; font-weight:bold;">[BROKEN WORKFLOW]</span>: Action button or route fails to produce expected outcome or dead-ends without navigation.
4. <span style="color:#6b7280; font-weight:bold;">[PROPOSED / UNIMPLEMENTED]</span>: Visual UI element or button is rendered on screen, but has no backing event handler or API integration.

---

## 2. Forensic Inventory of Workflow Gaps

### GAP-001: Context Loss on Direct Navigation to Clinical Notes
- **Status**: <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>
- **Page & Route**: [`/patient-history`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx) and `/clinical-notes-template`
- **Expected Workflow**: When a doctor navigates to *Patient History* from the sidebar, the page should provide a quick search/lookup bar to find any registered patient and begin charting immediately.
- **Actual Workflow**: The component expects `?id=...` or `?uhid=...` in the URL query string. When opened directly from the sidebar, no patient is selected, and there is no search input inside the component to query patients.
- **Exact Evidence**:
  In [`PatientHistory.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientHistory/PatientHistory.tsx):
  ```typescript
  const queryUhid = searchParams.get('id') || searchParams.get('uhid');
  ```
  If `queryUhid` is null, the form renders empty without an internal patient search bar.
- **User Impact**: Doctors are forced to navigate back to `/patient-registration`, search the patient, and click *View Patient Past History* to get into the charting view.
- **Recommended Correction**: Embed an inline patient search autocomplete bar at the top of `PatientHistory.tsx`.

---

### GAP-002: Context Loss in Indoor Summary Quick Jump Buttons
- **Status**: <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>
- **Page & Route**: [`/indoor-summary`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx)
- **Expected Workflow**: Clicking "Discharge Card" or "Inpatient Bill" quick-action buttons from the summary chart should carry the current patient's `admId` and `uhid` to the target screen.
- **Actual Workflow**: The component invokes `navigate('/discharge-card')` without appending query parameters.
- **Exact Evidence**:
  In [`IndoorSummaryChart.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorSummaryChart/IndoorSummaryChart.tsx):
  ```typescript
  onClick={() => navigate('/discharge-card')}
  onClick={() => navigate('/inpatient-bill')}
  ```
- **User Impact**: The destination page loads the default first admission in the database rather than the patient the doctor was evaluating on the summary chart.
- **Recommended Correction**: Update navigation calls to `navigate(`/discharge-card?admId=${selectedAdmId}&uhid=${selectedUhid}`)`.

---

### GAP-003: Bill Preview Static Return Navigation
- **Status**: <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>
- **Page & Route**: [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx)
- **Expected Workflow**: Clicking "Back" should return the operator to the referring screen (e.g., returning to `/billing` if opened from Billing, or `/inpatient-bill` if opened from IPD).
- **Actual Workflow**: The "Back to Registration" button hardcodes navigation exclusively to `/patient-registration`.
- **Exact Evidence**:
  In [`BillPreview.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx):
  ```typescript
  <button onClick={() => navigate('/patient-registration')}>
  ```
- **User Impact**: Inpatient billing clerks printing an invoice get kicked out of the Inpatient Department back into outpatient registration.
- **Recommended Correction**: Use `navigate(-1)` or read a `returnTo` search parameter.

---

### GAP-004: Lack of Automated Bed Transfer Workflow
- **Status**: <span style="color:#6b7280; font-weight:bold;">[PROPOSED / UNIMPLEMENTED]</span>
- **Page & Route**: [`/room-status`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx) & [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx)
- **Expected Workflow**: When an inpatient deteriorates and requires transfer from General Ward (`GEN-01`) to ICU (`ICU-01`), the operator should click a "Transfer Bed" button that frees `GEN-01`, allocates `ICU-01`, and recalculates split room charges.
- **Actual Workflow**: No "Transfer Bed" action exists. To move a patient, operators must manually edit the admission record in `indoor-register` or create a new admission, causing risk of orphaned bed occupancy states.
- **Exact Evidence**: [`RoomStatus.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomStatus/RoomStatus.tsx) is purely read-only; [`IndoorRegister.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx) only handles initial admissions.
- **User Impact**: Inpatient transfers require manual IT intervention in `beds.json`.
- **Recommended Correction**: Implement dedicated `POST /api/admissions/<id>/transfer-bed/` endpoint and a "Transfer Bed" modal.

---

### GAP-005: Absence of 1-Click Prescription Regimen Import in Discharge Card
- **Status**: <span style="color:#6b7280; font-weight:bold;">[PROPOSED / UNIMPLEMENTED]</span>
- **Page & Route**: [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx)
- **Expected Workflow**: Doctors should be able to select a pre-configured regimen from [`/standard-prescription-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx) to populate all 5 discharge take-home medicines with one click.
- **Actual Workflow**: While `StandardPrescriptionMaster` exists as a catalog, `DischargeCard.tsx` requires typing or selecting each discharge drug individually row-by-row.
- **Exact Evidence**:
  In [`DischargeCard.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx), there is no API call to `standardPrescriptionApi`.
- **User Impact**: Doctors spend unnecessary minutes typing routine discharge prescriptions.
- **Recommended Correction**: Add an "Import Prescription Template" dropdown in the discharge medications card.

---

### GAP-006: Missing Role-Based Route Guards (RBAC)
- **Status**: <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>
- **Page & Route**: Global Routing in [`App.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/App.tsx)
- **Expected Workflow**: Front desk staff should be restricted to registration/billing; ward nurses should see clinical modules; master tariff configurations should be locked to administrators only.
- **Actual Workflow**: All authenticated users have unrestricted read/write access to every screen, including master price catalogs and clinical records.
- **Exact Evidence**:
  In [`App.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/App.tsx):
  ```typescript
  {isAuthenticated ? ( ...all 46 routes rendered without role checks... )}
  ```
- **User Impact**: Potential for accidental tariff modification by clinical staff or unauthorized patient discharge.
- **Recommended Correction**: Implement a `role` attribute in operator sessions (`Admin`, `Doctor`, `Nurse`, `Billing`) with route guard wrapper components.

---

### GAP-007: Static Intercom and Contact List Integration
- **Status**: <span style="color:#6b7280; font-weight:bold;">[PROPOSED / UNIMPLEMENTED]</span>
- **Page & Route**: [`/intercomm-display`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IntercommDisplay/IntercommDisplay.tsx) & [`/contact-list`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ContactList/ContactList.tsx)
- **Expected Workflow**: In an emergency (e.g. *Code Blue in ICU*), clicking an extension should initiate a SIP/VoIP web call or send an urgent SMS notification.
- **Actual Workflow**: Pages display static informational text tables.
- **Exact Evidence**:
  In `IntercommDisplay.tsx`, telephone rows have no clickable `tel:` links or telephony APIs.
- **User Impact**: Operators must manually dial physical desk phones.
- **Recommended Correction**: Add `tel:` protocol URI links to support one-touch dialing from softphones and mobile devices.

---

### GAP-008: Two-Step Bed Release Protocol Disconnect
- **Status**: <span style="color:#d97706; font-weight:bold;">[PARTIALLY WORKING]</span>
- **Page & Route**: [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx) vs [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx)
- **Expected Workflow**: Once the doctor saves the Discharge Card, the bed should enter a transitional state `Pending Discharge / Cleaning`, and automatically reset to `Available` once the final bill is settled.
- **Actual Workflow**: Saving a discharge card does not immediately change the bed state; the bed remains marked `Occupied` until the billing clearance is recorded or the admission record is formally closed.
- **Exact Evidence**:
  [`DischargeCardDetailView`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/views.py) writes to `discharges.json` but does not mutate `beds.json`.
- **User Impact**: The live bed occupancy board may show a bed as occupied even though the patient has clinically departed.
- **Recommended Correction**: Implement intermediate bed status `Discharging / Awaiting Billing Clearance`.

