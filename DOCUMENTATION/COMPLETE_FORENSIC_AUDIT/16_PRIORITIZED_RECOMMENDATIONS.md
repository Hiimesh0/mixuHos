# FORENSIC AUDIT REPORT 16: PRIORITIZED RECOMMENDATIONS & ROADMAP

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Remediation Roadmap, Dependency Graph, and Safe Implementation Phasing  

---

## 1. Executive Implementation Strategy

The findings of this forensic audit indicate that the Mixu Infosystem application has a solid architectural core, comprehensive data population (389 interconnected records), and production-grade print outputs. However, several critical operational and routing bugs undermine reliability.

To ensure stability, remediation must follow a disciplined, 4-stage sequential roadmap where independent fixes are addressed first, followed by coordinated schema upgrades.

```
+-----------------------------------------------------------------------------------+
|                           PHASED REMEDIATION ROADMAP                              |
+-----------------------------------------------------------------------------------+
| PHASE 1: Critical Operational & Routing Fixes (P0 & P1) - IMMEDIATE               |
| • Fix InpatientBill.tsx phantom save (implement real bill persistence)            |
| • Fix App.tsx /patient-history vs /clinical-notes-template routing mismatch       |
| • Fix 4 mismatched navigation triggers (/deposit, /indoor-summary-chart, etc.)   |
| • Activate 20 action cards in IndoorOption.tsx with live patient context          |
+------------------------------------------+----------------------------------------+
                                           │
                                           ▼
+-----------------------------------------------------------------------------------+
| PHASE 2: Data Normalization & Master Persistence (P1 & P2)                        |
| • Backfill doctor_id foreign keys into clinical JSON stores                       |
| • Reconcile Bed SEMI-101 occupancy state in beds.json                             |
| • Add backend persistence for OPDChargesMaster, Profiles & Visit Headers          |
| • Convert Echo report quantitative dimensions to numeric floats                   |
+------------------------------------------+----------------------------------------+
                                           │
                                           ▼
+-----------------------------------------------------------------------------------+
| PHASE 3: Security & RBAC Hardening (P2)                                           |
| • Implement Django JWT Bearer Token verification on all /api/* routes             |
| • Establish Role-Based Access Control (Admin, Doctor, Receptionist, Nurse)        |
+------------------------------------------+----------------------------------------+
                                           │
                                           ▼
+-----------------------------------------------------------------------------------+
| PHASE 4: Seamless MySQL Migration (Future Enterprise Phase)                       |
| • Generate relational DDL with foreign keys and indexes                           |
| • Execute automated JSON-to-MySQL data migration script                           |
| • Switch backend Django DATABASES setting to MySQL engine                         |
+-----------------------------------------------------------------------------------+
```

---

## 2. Independent vs Coordinated Fixes Analysis

### 2.1 Category A: Independent Fixes (Can Be Fixed Immediately)
These issues are localized and can be resolved independently with zero risk of cascading regressions:
1. **`App.tsx` Route Reassignment (ISSUE-P1-001)**: Swapping `/patient-history` to point to `PatientHistory.tsx` and leaving `/patient-registration-list` for `PatientRegistrationList.tsx`.
2. **Navigation Link Normalization (ISSUE-P1-003)**:
   - `IndoorSummaryChart.tsx`: Change `navigate('/deposit')` to `navigate('/deposit-entry')`.
   - `InpatientBill.tsx`: Change `navigate('/indoor-summary-chart')` to `navigate('/indoor-summary')`.
   - `InpatientReceipt.tsx`: Change `navigate('/indoor-summary-chart')` to `navigate('/indoor-summary')`.
   - `IntercommDisplay.tsx`: Change `navigate('/contacts')` to `navigate('/contact-list')`.
3. **Billing OTP Button Cleanup (ISSUE-P3-001)**: Attach an OTP modal handler or remove the inert button in `Billing.tsx`.
4. **Bed Status Reconciliation (ISSUE-P2-002)**: Update `beds.json` Bed `SEMI-101` to `status: "Occupied"` and `current_admission_id: "ADM-000003"`.

---

### 2.2 Category B: Coordinated Fixes (Require Multi-File Alignment)
These issues require coordinated updates across frontend components, API service layers, and backend Django view/service layers:
1. **Inpatient Bill Real Persistence (ISSUE-P0-001)**:
   - *Backend*: Ensure `POST /api/bills/` or `POST /api/patients/<id>/bill/` accepts full IPD settlement payloads and writes to `bills.json`.
   - *Frontend API*: Implement `createBill(payload)` in `patientApi.ts` calling the backend endpoint with fallback handling.
   - *Component*: Update `InpatientBill.tsx` to handle success responses, update bill sequence counters, and navigate cleanly.
2. **Indoor Option Activation (ISSUE-P1-002)**:
   - *Component*: Add `onClick` / `to` routing logic to `ActionCard`.
   - *State*: Parse URL parameters (`?id=UHID-1023` or `?ipd=IPD2627/1001`), fetch patient demographics via `patientApi` / `admissionApi`, and populate the top header card.
3. **Doctor Foreign Key Normalization (ISSUE-P1-004)**:
   - *Backend Services*: Update `domain_services.py` to require and store `doctor_id` alongside `doctor_name`.
   - *Data Migration*: Run a one-time script backfilling `doctor_id: "DR-101"` into existing records in `dr_visits_procedures.json`, `ot_entries.json`, `admissions.json`, and `patient_visits.json`.
   - *Frontend Forms*: Ensure doctor dropdowns submit `{ doctor_id, doctor_name }`.
4. **Master Persistence for OPD Charges, Profiles & Visit Headers (ISSUE-P2-001)**:
   - *Backend*: Create serializers, views, and JSON stores for `opd_charges.json`, `opd_profiles.json`, and `visit_headers.json`.
   - *Frontend API*: Add API clients in `masterApi.ts`.
   - *Components*: Refactor `OPDChargesMaster.tsx`, `OPDChargesProfile.tsx`, and `VisitProcedureHeaderMaster.tsx` to fetch from and save to the new endpoints.

---

## 3. Recommended Implementation Sequence

```
Step 1: Fix App.tsx Routing Mismatch (ISSUE-P1-001)
   │
Step 2: Correct Mismatched Navigation Destinations (ISSUE-P1-003)
   │
Step 3: Implement Inpatient Bill Persistence Engine (ISSUE-P0-001)
   │
Step 4: Activate Indoor Option with Contextual Demographics (ISSUE-P1-002)
   │
Step 5: Reconcile SEMI-101 Bed Occupancy in beds.json (ISSUE-P2-002)
   │
Step 6: Backfill doctor_id Keys into Clinical Records (ISSUE-P1-004)
   │
Step 7: Implement Backend Persistence for In-Memory Masters (ISSUE-P2-001)
   │
Step 8: Run Full Regression Test Suite & Verification Build
```

