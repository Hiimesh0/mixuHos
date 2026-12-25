# 07 — Lab & Radiology Comparison

## 13. Laboratory Management (`PARTIALLY IMPLEMENTED` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `LabController.cs, LabDbContext.cs, LISController.cs, app/labs/` — Test master, analyte components, normal ranges, verification, LIS
- **Mixu (`PARTIALLY IMPLEMENTED`):** `LabQueue.tsx, InvestigationOrdered.tsx, ReportTemplate.tsx` — Lab queue status + generic report templates
- **Missing:** Structured analyte result entry, abnormal high/low flags, pathologist sign-off | **Integration Gap:** No TestMaster with normal ranges
- **Recommendation:** Build TestMaster + structured LabResult entry & verification (Complexity: High, Value: High)

## 14. Laboratory Sample Collection (`MISSING` | Priority: `P1`)
- **Danphe (`IMPLEMENTED`):** `LabController.cs (SampleCode, BarCode)` — Barcode sample collection, accessioning, sample tracking
- **Mixu (`MISSING`):** `—` — No sample collection/barcoding workflow
- **Missing:** Sample barcode generation, collection timestamp, sample rejection | **Integration Gap:** LabQueue jumps straight to report
- **Recommendation:** Add Sample Collection step in LabQueue (Complexity: Medium, Value: High)

## 15. Radiology Management (`PARTIALLY IMPLEMENTED` | Priority: `P2`)
- **Danphe (`IMPLEMENTED`):** `RadiologyController.cs, DicomController.cs, RadiologyDbContext.cs, app/radiology/` — Imaging orders, film/study status, DICOM viewer, verified report
- **Mixu (`PARTIALLY IMPLEMENTED`):** `ReportTemplate.tsx, TodayReportDashboard.tsx` — Generic report templates
- **Missing:** Modality worklist (X-Ray/CT/MRI/USG), DICOM PACS link, radiologist sign-off | **Integration Gap:** Mixed with generic ReportTemplate
- **Recommendation:** Add Radiology Worklist & modality templates (Complexity: Medium, Value: Medium)

## 16. Echo Reports (`IMPLEMENTED` | Priority: `P3`)
- **Danphe (`IMPLEMENTED`):** `RadiologyController.cs / DynamicTemplateController.cs` — Handled via Radiology/Cardiology templates
- **Mixu (`IMPLEMENTED`):** `EchoReport.tsx, EchoReportListCreateView, echoReportPrintGenerator.ts` — Dedicated 2D Echo form with Indication, LVEF, RWMA, finalize lock, Print Preview
- **Missing:** None (Mixu is specialized here) | **Integration Gap:** None
- **Recommendation:** Retain & add E2E serializer test (Complexity: Low, Value: High)
