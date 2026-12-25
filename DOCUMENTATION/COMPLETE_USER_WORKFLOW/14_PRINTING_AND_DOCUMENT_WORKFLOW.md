# 14 — PRINTING AND DOCUMENT OUTPUT WORKFLOW

**Project**: Mixu Infosystem Hospital Management System (`mixuHos`)  
**Scope**: Thermal Barcode Stickers, OPD Invoices, Inpatient Consolidated Bills, 2D Echo Ultrasound Reports & Statutory Certificates  
**Status**: **Authoritative Print Engineering Specification**

---

## 1. Document Generation Architecture

The Mixu Infosystem application rejects the browser's raw unstyled webpage printout. Instead, it utilizes client-side vector document rendering powered by `jspdf`, `jsbarcode`, and custom HTML canvas formatters to output NABH-compliant, print-ready documents with hospital emblem headers, barcode stamps, itemized financial tables, and verified digital doctor signatures.

```
                              [ DOCUMENT GENERATION REQUEST ]
                                             |
    +--------------------+-------------------+-------------------+--------------------+
    |                    |                   |                   |                    |
    v                    v                   v                   v                    v
[ ENGINE 1 ]         [ ENGINE 2 ]        [ ENGINE 3 ]        [ ENGINE 4 ]         [ ENGINE 5 ]
Thermal Sticker      OPD Tax Bill        Universal Engine    2D Echo Ultrasound   Statutory Certs
Generator            Printer             (Inpatient Bill,    Print Engine         (Medical, MLC,
(50mm x 25mm)        (A4 Portrait)       Discharge Card)     (2-Page Cardiac)     Death Certificates)
    |                    |                   |                   |                    |
    +--------------------+-------------------+-------------------+--------------------+
                                             |
                                             v
                              [ BROWSER PDF PREVIEW / SPOOLER ]
                              - Native PDF tab launched with data URI
                              - Crisp vector fonts (Inter / Helvetica)
                              - Hardware print ready (Thermal / Laser)
```

---

## 2. The 5 Core Document Printing Engines

### 2.1 Thermal Barcode Patient Sticker Printer
- **Source Generator**: [`frontend/src/utils/patientStickerGenerator.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/patientStickerGenerator.ts)
- **Access Route**: Click **Print Sticker** on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) or in the patient search table.
- **Physical Specifications**:
  - Paper Size: Standard 50mm × 25mm (or 2" × 1") thermal label / wristband roll.
  - Orientation: Landscape.
  - Printer Compatibility: Zebra, TSC, Citizen, TVS, Honeywell thermal barcode printers.
- **Printed Layout**:
  - Header: Hospital Name ("Mixu Infosystem Hospital") in bold.
  - Line 1: Patient Full Name (e.g. *Mr. Nikhil Subhash Roy*), Age (e.g. *42 Y*), Sex (`M`).
  - Line 2: Universal CODE128 Barcode encoding the exact UHID (`UHID-1001`).
  - Line 3: Printed UHID string with Registration Date and Consulting Doctor.
- **Clinical Role**: Affixed to physical OPD file covers, inpatient wristbands, blood collection vacutainers, and radiological film jackets.

---

### 2.2 Outpatient (OPD) Tax Invoice Printer
- **Source Generator**: [`frontend/src/utils/patientBillGenerator.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/patientBillGenerator.ts)
- **Access Route**: Click **Print Bill (A4 PDF)** on [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) or visit [`/bill-preview`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/BillPreview/BillPreview.tsx).
- **Physical Specifications**:
  - Paper Size: A4 Portrait (210mm × 297mm).
  - Printer Compatibility: HP LaserJet, Canon, Epson laser and ink-tank printers.
- **Printed Layout**:
  - Top Header: Mixu Hospital emblem, institutional address, contact phone, GSTIN, and NABH Accreditation Seal.
  - Invoice Meta: Invoice No (`BILL-XXXXXX`), Date, Time, Payment Mode.
  - Patient Block: UHID, Name, Age, Sex, Mobile, Address, Consulting Physician.
  - Charges Table: Serial Number, Service Description, Quantity, Unit Rate, Total (Rs.).
  - Financial Summary: Gross Amount, Authorized Discount with **Discount Remarks Reason**, Tax Amount, Net Amount Payable, Amount Received, Balance Outstanding.
  - Footer: Amount in words ("Rupees Five Hundred Only"), Computer-generated disclaimer, Authorized Cashier Signature line.

---

### 2.3 2D Echocardiography Clinical Report Printer
- **Source Generator**: [`frontend/src/utils/echoReportPrintGenerator.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/echoReportPrintGenerator.ts)
- **Access Route**: Click **Print PDF Report** on [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx).
- **Physical Specifications**:
  - Paper Size: Multi-page A4 Portrait.
  - Margins: 10mm uniform border with professional royal-blue institutional headers.
- **Printed Layout**:
  - Page 1:
    - Institutional header with medical department banner (*Department of Non-Invasive Cardiology*).
    - Patient Clinical Summary: UHID, Name, Age, Sex, Height, Weight, BSA ($m^2$), Blood Pressure, Referral Indication.
    - Two-column M-Mode anatomical parameters (LVIDd, LVIDs, EF %, FS %, IVSd, LVPWd, LA, Aorta, RV, TAPSE) with normal adult reference values.
    - Color Doppler hemodynamic table: Mitral E/A velocities, Tricuspid gradient, PASP, Aortic velocities.
  - Page 2:
    - Qualitative assessment: 16-Segment LV Regional Wall Motion Map, Valvular morphology, Pericardial space.
    - Clinical Impression / Definitive Conclusion.
    - Digital Doctor Signature with Medical Registration Number (e.g. *Dr. Nilesh Mahale, MD, DM Cardio, Reg No: G-23451*).

---

### 2.4 Inpatient Consolidated Bill Printer
- **Source Generator**: [`frontend/src/utils/universalPrintGenerator.ts`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/utils/universalPrintGenerator.ts)
- **Access Route**: Click **Print Inpatient Bill** on [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx).
- **Printed Layout**:
  - Inpatient Particulars: Admission ID (`ADM-XXXXXX`), IPD Number, Admission Date, Discharge Date, Length of Stay (Bed Days), Room Category, Bed Number.
  - Multi-Section Itemized Ledger:
    1. *Section A: Room & Nursing Bed Charges* (Bed Days × Daily Tariff).
    2. *Section B: Doctor Rounds & Bedside Procedures* (Consultant rounds, dressing, catheterization).
    3. *Section C: Operation Theatre & Surgical Charges* (Surgeon fees, anesthesia, OT use).
    4. *Section D: Pathology & Diagnostic Testing* (Blood work, ECG, X-Ray).
  - Credit Deductions: Itemized advance deposit vouchers (`DEP-XXXXXX`) deducted from gross sum.
  - Final Balance: Net payable balance, insurance TPA co-pay details, and settlement signature block.

---

### 2.5 Statutory Institutional Certificate Printers
- **Access Routes**:
  - [`/medical-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MedicalCertificate/MedicalCertificate.tsx) (Sickness Leave & Fitness)
  - [`/mlc-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/MlcCertificate/MlcCertificate.tsx) (Medico-Legal Trauma Certificate)
  - [`/death-certificate`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DeathCertificate/DeathCertificate.tsx) (Hospital Death Certificate)
- **Printed Layout**:
  - Elegant parchment border with official hospital watermark.
  - Formal legal phrasing ("This is to certify that Mr./Ms. ... was under my professional clinical care...").
  - Clear diagnosis, absence period authorized, physical identification marks, and thumb impression box.
  - Medical Superintendent stamp and registration seal.

---

## 3. Recommended Hardware & Browser Settings

To achieve perfect document printing without unwanted browser margins:

1. **Browser Print Settings (Chrome / Edge / Firefox)**:
   - **Destination**: Select physical thermal or laser printer (or *Save as PDF*).
   - **Margins**: Set to **None** (or **Minimum**). Do not use "Default" as it adds browser URL footers.
   - **Headers and Footers**: **Uncheck** (removes URL and page numbers from the margins).
   - **Background Graphics**: **Check / Enable** (required to print table borders, badges, and colored headers).
2. **Thermal Barcode Printers**:
   - In printer properties, configure paper size to `50mm x 25mm` (or `2" x 1"`).
   - Sensor type: `Gap / Notch` detection.

