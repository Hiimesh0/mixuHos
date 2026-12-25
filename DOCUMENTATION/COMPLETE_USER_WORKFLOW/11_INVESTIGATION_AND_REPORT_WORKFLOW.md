# 11 — INVESTIGATION AND DIAGNOSTIC REPORT WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Pathology Laboratory Testing, Specimen Tracking, 2D Echocardiography, Report Templates & Daily Diagnostic Dashboard  
**Primary Operators**: Laboratory Technicians, Pathologists, Sonographers, Cardiologists, Ward Nurses  
**Status**: **Authoritative Diagnostic Standard**

---

## 1. Diagnostic Pipeline Architecture

The diagnostic subsystem manages both clinical pathology investigations and specialized cardiac imaging (2D Echocardiography). It guarantees that laboratory and imaging orders placed from OPD or IPD are tracked from specimen collection to final signed report delivery.

```
                              [ CLINICAL INVESTIGATION ORDER ]
                              Placed from OPD (/patient-history)
                              or Inpatient Hub (/indoor-option Card 12)
                                             |
                      +----------------------+----------------------+
                      |                                             |
                      v                                             v
          [ PATHOLOGY & GENERAL LAB ]                   [ 2D ECHOCARDIOGRAPHY ]
          Portal: /investigation-ordered                Portal: /echo-report
                      |                                             |
                      v                                             v
          1. Order Verification                         1. Patient & History Selection
          2. Specimen Collection                        2. M-Mode & 2D Chamber Measurements
             (Pending -> Sample Collected)                 (LVIDd, LVIDs, EF%, IVSd, LA, Ao)
          3. Analysis & Parameter Entry                 3. Color Doppler & Hemodynamics
          4. Report Verification & Sign-off             4. Structural & Wall Motion Evaluation
          5. Final Report PDF Print                     5. Impression & Cardiologist Sign-off
                      |                                 6. Institutional A4 PDF Generation
                      +----------------------+----------------------+
                                             |
                                             v
                              [ INTEGRATION & TIMELINE ]
                              - Diagnostic findings auto-attach to /patient-past-info
                              - Test fees aggregate into /billing (OPD) or /inpatient-bill (IPD)
                              - Status reflects on /today-report-dashboard
```

---

## 2. Laboratory Pathology Workflow ([`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx))

### Step 1: Receiving & Filtering Test Orders
- Technicians open [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx).
- Filter orders by:
  - Department: `Biochemistry`, `Hematology`, `Microbiology`, `Clinical Pathology`, `Radiology / X-Ray`.
  - Status: `All`, `Pending`, `Sample Collected`, `Completed`.
  - Patient Context: UHID or IPD number.

### Step 2: Specimen Collection (Phlebotomy)
1. Patient arrives at laboratory (or nurse draws blood in IPD ward).
2. Phlebotomist verifies patient identity using barcode scanner or UHID.
3. System displays the ordered test panel (e.g. *Complete Blood Count, Serum Creatinine, Liver Function Test, Lipid Profile, Urine Routine*).
4. Phlebotomist collects specimen, affixes barcode label, and changes status to **Sample Collected**.
5. The timestamp is recorded in [`backend/data/investigations.json`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/investigations.json).

### Step 3: Result Entry & Quality Validation
1. Technician processes specimen on laboratory analyzer.
2. Operator opens the test order row and enters quantitative findings:
   - Example (CBC):
     - Hemoglobin: `13.5` g/dL (Reference: 12.0 - 16.0) &rarr; Status: Normal
     - Total WBC: `14,200` /cumm (Reference: 4,000 - 11,000) &rarr; Status: **Elevated (Flagged)**
     - Platelet Count: `2.40` Lakhs/cumm (Reference: 1.50 - 4.50) &rarr; Status: Normal
3. Technician enters Pathologist's clinical remarks (e.g. *Neutrophilic leukocytosis noted*).
4. Clicks **Save & Complete Report**. Status transitions to `Completed`.
5. Report is immediately downloadable and viewable by treating doctors on [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx).

---

## 3. Specialized 2D Echocardiography Workflow ([`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx))

The 2D Echo module is an authoritative cardiac ultrasound reporting suite with full hemodynamic computation:

### Step 1: Initiating an Echo Exam
- Cardiologist opens [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx) (or clicks Card 18 on `/indoor-option`).
- Selects patient context. If opened from Indoor Option, patient UHID and IPD number are pre-filled.
- System auto-generates sequential report ID (`ECHO-XXXXXX`).

### Step 2: Cardiac Dimensions & Fractional Mechanics (M-Mode)
Cardiologist inputs millimeter measurements; the system automatically calculates systolic and diastolic indices:

| Measurement Parameter | Symbol | Normal Adult Range | System Metric Calculated |
| :--- | :---: | :---: | :--- |
| **LV End-Diastolic Dimension** | `LVIDd` | 35.0 - 55.0 mm | Base chamber size |
| **LV End-Systolic Dimension** | `LVIDs` | 25.0 - 40.0 mm | Systolic excursion |
| **Ejection Fraction** | `EF` | 55.0 - 75.0 % | LV systolic performance |
| **Fractional Shortening** | `FS` | 28.0 - 44.0 % | Auto: $\frac{\text{LVIDd} - \text{LVIDs}}{\text{LVIDd}} \times 100$ |
| **Interventricular Septum (d)** | `IVSd` | 6.0 - 11.0 mm | Septal hypertrophy marker |
| **LV Posterior Wall (d)** | `LVPWd` | 6.0 - 11.0 mm | Posterior hypertrophy marker |
| **Left Atrium Dimension** | `LA` | 20.0 - 40.0 mm | LA enlargement check |
| **Aortic Root Dimension** | `AO` | 20.0 - 37.0 mm | Aortic root dilation check |
| **TAPSE (RV Function)** | `TAPSE` | 16.0 - 24.0 mm | Right ventricular systolic function |

### Step 3: Color Doppler & Valvular Hemodynamics
The physician inspects the 4 cardiac valves and logs Doppler flow velocities:
- **Mitral Valve**: E Velocity (m/s), A Velocity (m/s), E/A Ratio (Normal: > 1.0; Reversal indicates Diastolic Dysfunction).
- **Tricuspid Valve**: Peak TR Velocity (m/s), Estimated RVSP / Pulmonary Artery Systolic Pressure (PASP in mmHg).
- **Aortic Valve**: Peak Aortic Velocity (m/s), Peak Gradient (mmHg), Mean Gradient (mmHg) for Aortic Stenosis grading.

### Step 4: Qualitative Regional Wall Motion & Valve Morphology
- **Regional Wall Motion**: Normal / Hypokinesia / Akinesia across Anterior, Inferior, Lateral, and Septal territories.
- **Valvular Lesions**: Trivial / Mild / Moderate / Severe Regurgitation or Stenosis.
- **Pericardial Effusion**: Nil / Minimal / Moderate / Tamponade physiology.

### Step 5: Clinical Impression & High-Resolution Print
1. Cardiologist inputs final clinical conclusion:  
   *Example: "Normal LV cavity dimensions with preserved systolic function (LVEF: 62%). Grade I LV diastolic dysfunction. No regional wall motion abnormalities. Normal valves."*
2. Selects signing cardiologist (e.g. *Dr. Nilesh Mahale, MD, DM Cardiology*).
3. Clicks **Finalize Report & Lock**.
4. Clicks **Print PDF Report**.
5. System invokes [`echoReportPrintGenerator.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/echoReportPrintGenerator.ts) producing an institutional 2-page cardiac ultrasound document featuring hospital crest, two-column anatomical measurements, Doppler hemodynamics table, and verified doctor digital signature.

---

## 4. Supporting Diagnostic Modules

### 4.1 Reusable Report Templates ([`/report-template`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ReportTemplate/ReportTemplate.tsx))
- Enables senior consultants to create standardized reporting templates for routine investigations (e.g., *Normal Adult 2D Echo, Stress Thallium Test, Holter 24-hr Summary, USG Abdomen & Pelvis*).
- Technicians can load a template with one click, edit only patient-specific variations, and finalize reports in under 2 minutes.

### 4.2 Medical Shorthand Expansions ([`/short-form-master`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/ShortFormMaster/ShortFormMaster.tsx))
- Provides institutional abbreviations and expansions (e.g. `RWMA` &rarr; *Regional Wall Motion Abnormality*, `LVEF` &rarr; *Left Ventricular Ejection Fraction*, `PASP` &rarr; *Pulmonary Artery Systolic Pressure*).

### 4.3 Diagnostic Census Dashboard ([`/today-report-dashboard`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/TodayReportDashboard/TodayReportDashboard.tsx))
- Daily clinical command dashboard summarizing:
  - Total Echo Scans conducted today.
  - Total Pathology Tests ordered vs completed.
  - Critical laboratory value alerts pending review by treating consultants.

