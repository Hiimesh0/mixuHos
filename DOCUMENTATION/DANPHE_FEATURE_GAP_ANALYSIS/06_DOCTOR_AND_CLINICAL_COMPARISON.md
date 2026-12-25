# 06 — Doctor & Clinical Comparison

## 9. Doctor Clinical Management (`IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `DoctorsController.cs, DoctorsDbContext.cs, app/doctors/` — OPD/IPD patient worklist, orders, clinical summary
- **Mixu (`IMPLEMENTED`):** `DoctorDashboard.tsx, PatientHistory.tsx, DrVisitProcedure.tsx` — Doctor worklist, visit notes, bedside procedures
- **Missing:** CPOE unified order basket (Lab + Rad + Rx) | **Integration Gap:** Orders scattered across separate pages
- **Recommendation:** Add unified Doctor CPOE order panel (Complexity: Medium, Value: High)

## 10. Clinical Notes (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `ClinicalController.cs, app/clinical-notes/, DynamicTemplateController.cs` — Progress notes, SOAP, subjective/objective, dynamic templates
- **Mixu (`PARTIALLY IMPLEMENTED`):** `PatientHistory.tsx, ReportTemplate.tsx` — Free-text & template clinical notes
- **Missing:** Structured SOAP notes & dynamic clinical form builder | **Integration Gap:** None
- **Recommendation:** Add structured SOAP/Progress note templates (Complexity: Medium, Value: Medium)

## 11. Prescription Management (`DISCONNECTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `PharmacyPrescriptionController.cs, OrdersController.cs` — Structured Rx with dose, frequency, duration -> Pharmacy queue
- **Mixu (`DISCONNECTED`):** `StandardPrescriptionMaster.tsx, PatientHistory.tsx` — Standard Rx templates saved in notes
- **Missing:** Structured Rx items do not auto-enqueue in PharmacyDispensing | **Integration Gap:** Broken Doctor -> Pharmacy handoff
- **Recommendation:** Create PrescriptionOrder model linked to PharmacyDispensing (Complexity: Medium, Value: High)

## 12. Investigation Orders (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `OrdersController.cs, OrdersDbContext.cs, app/orders/` — Unified CPOE lab/imaging/procedure order requisitions
- **Mixu (`PARTIALLY IMPLEMENTED`):** `InvestigationOrdered.tsx, InvestigationListCreateView` — Create investigation order linked to patient
- **Missing:** Separate Lab vs Imaging routing & billing auto-trigger | **Integration Gap:** No auto-bill item creation on order
- **Recommendation:** Link InvestigationOrdered to Billing & LabQueue (Complexity: Medium, Value: High)

## 40. Medical Records (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `MedicalRecordsController.cs, MedicalRecordsDbContext.cs, app/medical-records/` — ICD-10 coding, MRD indexing, birth/death/MLC registers, govt reports
- **Mixu (`PARTIALLY IMPLEMENTED`):** `AllPatientHistory.tsx, DeathCertificate.tsx, MedicalCertificate.tsx, MlcCertificate.tsx` — History + Death/Medical/MLC certificates
- **Missing:** ICD-10 diagnosis coding & Birth Register | **Integration Gap:** No ICD-10 lookup
- **Recommendation:** Add ICD-10 diagnosis field to PatientHistory/Discharge (Complexity: Medium, Value: Medium)
