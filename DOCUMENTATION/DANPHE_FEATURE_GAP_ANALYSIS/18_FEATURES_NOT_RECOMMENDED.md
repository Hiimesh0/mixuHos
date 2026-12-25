# 18 — Danphe Features NOT Recommended for Copying

1. **Angular 7.1.0 & .NET Framework 4.6.1 Stack:** Legacy, EOL-era frameworks; Mixu's React 19 + TypeScript + Django REST + Electron stack is superior.
2. **45 Separate EF6 `DbContext`s:** Over-fragmented for Mixu's scale; keep Mixu's clean single Django app / modular repositories.
3. **Nepal-Specific Government Modules (`SSFController`, `NepaliReceiptController`, `GovInsuranceController`):** Country-specific regulatory modules not applicable to Mixu's target hospitals.
4. **Staff Attendance & Payroll (`PayrollController`, `P4`):** High maintenance, better handled by dedicated HR/payroll software.
5. **Fixed Asset Depreciation & CSSD (`FixedAsset`, `CSSD`, `P4`):** Heavy ERP modules that add complexity without immediate clinical ROI.
6. **Hardware DICOM PACS & Serial LIS Daemons (Postpone to `P3`):** Require vendor-specific hospital hardware testing.
