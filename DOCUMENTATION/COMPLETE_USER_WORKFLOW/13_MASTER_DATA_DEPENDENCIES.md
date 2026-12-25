# 13 — MASTER DATA DEPENDENCIES & CONFIGURATION SEQUENCE

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Configuration Priority, Master Data Hierarchy, Entity Relational Map & Downstream Impact Analysis  
**Primary Operators**: Hospital System Administrators, Medical Directors, IT Operations  
**Status**: **Authoritative Configuration Architecture**

---

## 1. Master Data Hierarchy & Initial Setup Sequence

Before any clinical transactions (patient registrations, admissions, surgeries, billing) can occur, the hospital's master catalogs must be populated in strict order. Attempting to run a transactional module without its prerequisite master records causes UI dropdown failures, empty selectors, or validation errors.

```
                              [ HOSPITAL GO-LIVE MASTER SETUP SEQUENCE ]
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| PHASE 1: CORE INSTITUTIONAL MASTERS                                                               |
| 1. /department-master       --> Define Cardiology, Orthopedics, General Medicine, General Surgery |
| 2. /doctor-master           --> Register physicians & link to Department; set consultation fees   |
| 3. /medicine-master         --> Import hospital pharmacy formulary, strengths, packaging & brands |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| PHASE 2: INPATIENT FACILITY & CLINICAL MASTERS                                                    |
| 4. /room-type-master        --> Define room tiers: General Ward, Semi-Special, Deluxe, ICU/ICCU   |
| 5. /bed-master              --> Create beds (GEN-01, SEMI-101, DLX-201, ICU-01) with daily rates  |
| 6. /visiting-type-master    --> Configure doctor round tiers: Routine Round, Emergency, Night     |
| 7. /visit-procedure-header  --> Configure service heads: Consultant Round, Dressing, Catheter     |
| 8. /operation-group-master  --> Configure surgery tiers: Minor, Major, Supra-Major                |
| 9. /advice-master           --> Standard discharge instructions, diet advice & activity limits    |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| PHASE 3: OUTPATIENT TARIFF & TPA INSURANCE MASTERS                                                |
| 10. /opd-patient-category   --> Define tariff schemes: General, Trust/BPL, Hospital Staff, VIP    |
| 11. /opd-charges-master     --> Standard OPD service price list: ECG, Dressing, Injection         |
| 12. /opd-charges-profile    --> Departmental service bundles mapping consultation fee tiers       |
| 13. /insurance-company      --> Register TPA & private health insurance companies                 |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| PHASE 4: DIAGNOSTIC & CERTIFICATION MASTERS                                                       |
| 14. /report-template        --> Reusable clinical reporting headers & structured text blocks      |
| 15. /short-form-master      --> Medical shorthand expansions (e.g. LVEF -> Ejection Fraction)     |
| 16. /certificate-template   --> Standard layouts for Fitness, Sickness Leave & Institutional certs|
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Complete Master Dependency Matrix

| # | Master Module | Source File | Depends On | Used By (Downstream Modules) | Impact If Missing or Incomplete |
|:---:|:---|:---|:---|:---|:---|
| 1 | **Department Master** | [`DepartmentMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DepartmentMaster/DepartmentMaster.tsx) | None (Independent) | `/doctor-master`, `/opd-charges-profile` | Doctors cannot be mapped to medical specialties; department filter fails. |
| 2 | **Doctor Master** | [`DoctorMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DoctorMaster/DoctorMaster.tsx) | `/department-master` | `/patient-registration`, `/indoor-register`, `/dr-visit-procedure`, `/ot-entry`, `/echo-report`, `/billing` | **CRITICAL**: Front desk cannot assign doctors; inpatient rounds and surgeries cannot be logged. |
| 3 | **Medicine Master** | [`MedicineMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicineMaster/MedicineMaster.tsx) | None (Independent) | `/standard-prescription-master`, `/discharge-card`, `/patient-history` | Doctors cannot prescribe medications; discharge take-home prescriptions cannot be selected. |
| 4 | **Room Type Master** | [`RoomTypeMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/RoomTypeMaster/RoomTypeMaster.tsx) | None (Independent) | `/bed-master`, `/indoor-register`, `/room-charges`, `/inpatient-bill` | Cannot configure new beds; bed tariff calculation defaults to zero. |
| 5 | **Bed Master** | [`BedMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BedMaster/BedMaster.tsx) | `/room-type-master` | `/indoor-register`, `/room-status`, `/indoor-option`, `/inpatient-bill` | **CRITICAL**: Hospital admissions cannot be registered; bed availability board is empty. |
| 6 | **Visiting Type Master** | [`VisitingTypeMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/VisitingTypeMaster/VisitingTypeMaster.tsx) | None (Independent) | `/dr-visit-procedure`, `/inpatient-bill` | Ward nurses cannot distinguish routine rounds from emergency night reviews. |
| 7 | **Visit Procedure Header Master** | [`VisitProcedureHeaderMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/VisitProcedureHeaderMaster/VisitProcedureHeaderMaster.tsx) | None (Independent) | `/dr-visit-procedure` | Nurses must manually type service descriptions during every shift. |
| 8 | **Operation Group Master** | [`OperationGroupMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OperationGroupMaster/OperationGroupMaster.tsx) | None (Independent) | `/operation-charges`, `/ot-entry` | OT staff cannot classify surgical procedures into Minor, Major, or Supra-Major tiers. |
| 9 | **Advice Master** | [`AdviceMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/AdviceMaster/AdviceMaster.tsx) | None (Independent) | `/discharge-card` | Doctors must type lengthy post-op diet, activity, and wound care advice manually. |
| 10 | **OPD Patient Category** | [`OPDPatientCategory.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDPatientCategory/OPDPatientCategory.tsx) | None (Independent) | `/patient-registration`, `/billing` | Registration defaults to standard tariff; cannot apply Trust/BPL or Staff concessions. |
| 11 | **OPD Charges Master** | [`OPDChargesMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDChargesMaster/OPDChargesMaster.tsx) | None (Independent) | `/billing`, `/patient-registration` (Bill Card) | Billing clerk must manually key in prices for dressing, ECG, injections, and sutures. |
| 12 | **OPD Charges Profile** | [`OPDChargesProfile.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OPDChargesProfile/OPDChargesProfile.tsx) | `/opd-charges-master`, `/department-master` | `/billing` | Cannot auto-apply bundled service tariffs for outpatient clinics. |
| 13 | **Insurance Company Master** | [`InsuranceCompanyMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InsuranceCompanyMaster/InsuranceCompanyMaster.tsx) | None (Independent) | `/patient-registration`, `/inpatient-bill` | Front desk cannot select verified TPA health insurance providers from dropdown. |
| 14 | **Standard Prescription Master** | [`StandardPrescriptionMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/StandardPrescriptionMaster/StandardPrescriptionMaster.tsx) | `/medicine-master` | `/patient-history`, `/discharge-card` | Doctors cannot one-click prescribe standard multi-drug regimens for common conditions. |
| 15 | **Report Template** | [`ReportTemplate.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ReportTemplate/ReportTemplate.tsx) | None (Independent) | `/echo-report`, `/today-report-dashboard` | Sonographers and pathologists cannot load pre-structured reporting layouts. |
| 16 | **Short Form Master** | [`ShortFormMaster.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ShortFormMaster/ShortFormMaster.tsx) | None (Independent) | `/echo-report`, `/patient-history` | Clinical abbreviations do not auto-expand during clinical typing. |
| 17 | **Certificate Template** | [`CertificateTemplate.tsx`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/CertificateTemplate/CertificateTemplate.tsx) | None (Independent) | `/medical-certificate`, `/mlc-certificate` | Statutory institutional certificates cannot be rendered with custom wording. |

---

## 3. Maintenance Protocols

- **Price Escalations / Tariff Updates**:
  When hospital consultation or bed charges change, update [`/doctor-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DoctorMaster/DoctorMaster.tsx) and [`/bed-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BedMaster/BedMaster.tsx). Existing bills in [`bills.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/bills.json) retain historical amounts, while new transactions utilize the updated tariffs immediately.
- **Deactivating Doctors or Formularies**:
  In [`/doctor-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DoctorMaster/DoctorMaster.tsx), toggling a doctor to `Inactive` hides them from future patient registration dropdowns while preserving their name on historical inpatient rounds and surgical logs.

