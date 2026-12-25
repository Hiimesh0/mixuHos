# 10. Print & Export Verification

Verified backend PDF & export generation in `python manage.py test patients --verbosity=2` (**65/65 OK**):
- `test_patient_sticker_pdf_endpoint`: Valid PDF with scannable Code 128 barcode (`GET /api/patients/<id>/sticker.pdf`).
- `test_patient_bill_and_pdf_endpoints`: Valid A4 invoice PDF with persistent sequential invoice numbering (`GET /api/patients/<id>/bill.pdf`).
- `test_bill_discount_calculation_and_validation`: Validated percentage/fixed discount bounds and net payable recalculation in PDF output.
- `test_fhir_r4_patient_bundle_export`: Validated HL7 FHIR R4 `Bundle` JSON export (`GET /api/fhir/Patient/<uhid>/`).
- `test_sanitized_zip_backup`: Verified `/api/system/backup/` exports sanitized JSON collections with credentials and session tokens stripped.
- Note: Physical printer dialog / OS print-preview rendering was not triggered in headless Selenium; browser `window.print()` handlers and jsPDF utilities compiled cleanly (`npx tsc --noEmit` + `vite build`).
