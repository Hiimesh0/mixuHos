# 11. Concurrency Test Results

Executed in `QualityRepairACIDAndConcurrencyTests` (`python manage.py test patients --verbosity=2`):
1. `test_concurrent_patient_registrations_unique_uhid` (**PASS**): 8 parallel threads via `ThreadPoolExecutor` created 8 patients simultaneously -> 8 unique sequential UHIDs, zero duplicates, zero lost updates.
2. `test_concurrent_bed_allocation_prevents_double_booking` (**PASS**): 4 parallel threads attempting `IndoorAdmissionRepository.admit_patient` on `ICU-01` -> **1 succeeded, 3 raised `ValidationError`**, exactly **1** admission persisted (failed admissions rolled back cleanly).
3. `test_concurrent_pharmacy_dispense_prevents_negative_stock` (**PASS**): Initial `stockQty = 5`; 3 parallel threads requesting `qty = 3` -> **1 succeeded, 2 raised `ValidationError`**, final `stockQty = 2` (zero negative inventory).
4. `test_django_orm_acid_transaction_rollback` (**PASS**): `transaction.atomic()` against SQLite ORM forced exception mid-transaction -> `COUNT: 0` (full rollback).
