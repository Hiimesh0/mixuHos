# MIXU INFOSYSTEM — PRINT AND REPORT WORKFLOW SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `PRINT-DOC-14`  
**Status:** Comprehensive Print Engine Audit  

---

## 1. PRINT PIPELINE ARCHITECTURE

Mixu Infosystem provides a tri-modal document generation engine supporting thermal barcode stickers, formatted A4 invoices, and multi-page vector clinical PDFs:

```mermaid
flowchart TD
    DOC_TRIGGER["User Clicks 'Print / Generate PDF'"] --> FORMAT_DECISION{"Determine Output Type"}
    
    %% Mode 1: Vector PDF
    FORMAT_DECISION -- "Echo Cardiology Report" --> M_ECHO["echoReportPrintGenerator.ts"]
    M_ECHO --> JSPDF_ENG["jsPDF Vector Canvas Engine"]
    JSPDF_ENG --> BLOB_DOWN["Direct PDF Download / Preview"]

    %% Mode 2: Thermal & Avery Stickers
    FORMAT_DECISION -- "Patient Barcode Stickers" --> M_STICKER["patientStickerGenerator.ts"]
    M_STICKER --> BARCODE_ENG["JsBarcode (Code 128) Render"]
    BARCODE_ENG --> STICKER_GRID["24-Sticker Avery Grid Sheet"]
    STICKER_GRID --> BLOB_DOWN

    %% Mode 3: CSS Media Print
    FORMAT_DECISION -- "Inpatient Bill / Receipt / Prescriptions" --> M_HTML["CSS @media print DOM Generator"]
    M_HTML --> EMBLEM["Inject Mixu Emblem & NABH Header"]
    EMBLEM --> WIN_PRINT["window.print() Native Print Dialog"]
```

---

## 2. COMPREHENSIVE PRINT MODULES SPECIFICATION

| Document Type | Source Module | Engine / Library | Paper Size | Layout Attributes | Header / Watermark |
|:---|:---|:---:|:---:|:---|:---:|
| **Patient Barcode Sticker** | `PatientRegistration` | `jsPDF` + `JsBarcode` | Avery 24-Label Sheet | 3x8 Grid, Barcode 128, UHID, Name, Age/Sex, Date | Hospital Name Header |
| **OPD Case Paper Slip** | `PatientRegistration` | CSS `@media print` | Thermal 80mm / A5 | Token No, UHID, Patient Demographics, Doctor Assigned | Hospital Banner |
| **Clinical Prescription** | `PatientHistory` | CSS `@media print` | A4 Portrait | Rx Symbol, Vitals, Chief Complaints, Medicines Table, Advice | Clean Letterhead + Signature |
| **Inpatient Bill** | `InpatientBill` | `html2canvas` + `jsPDF` / CSS | A4 Portrait | Bed Days, Daily Rounds, OT Surgeries, Deposits Deducted | Mixu Emblem + NABH Seal |
| **Inpatient Receipt** | `InpatientReceipt` | CSS `@media print` | A5 Landscape / A4 | Receipt No, Received From, Amount in Words, Mode, Signature | Official Cash Receipt Header |
| **Discharge Card** | `DischargeCard` | CSS `@media print` | A4 Multi-page | Final Diagnosis, Operative Findings, Discharge Rx, Follow-up | Full Institutional Header |
| **2D Echo Study Report** | `EchoReport` | `echoReportPrintGenerator` | 2-Page A4 | LVIDd/s, EF %, Valves, Doppler Profiles, Conclusion | Branded Cardiology Letterhead |
| **Medical / MLC Certificate** | Certificate Modules | CSS `@media print` | A4 Portrait | Legal Declaration, Patient ID, Medical Opinion, Police Info | Official Medico-Legal Seal |

