# API Architecture

Initial proposed API design to support the discovered workflows.

## 1. Patients API
- **Endpoint:** `/api/patients/`
- **Methods:** GET (search), POST (create)
- **Purpose:** Manage patient demographic data.
- **Authentication:** Required.
- **Permission:** Reception, Admin.
- **Performance:** GET requests must support fast fuzzy search by Name, Mobile, and UHID using database indexes.

## 2. Admissions API
- **Endpoint:** `/api/admissions/`
- **Methods:** GET (list active), POST (admit)
- **Purpose:** Handle IPD registration and bed allocation.
- **Validation:** Must verify Bed is Unoccupied before allocating.
- **Database impact:** Creates `ipd_admission` record, updates `master_bed` status.

## 3. Charges API
- **Endpoint:** `/api/admissions/{id}/charges/`
- **Methods:** GET, POST
- **Purpose:** Add a clinical or operational charge to a patient's bill.
- **Validation:** Amount must be > 0.
- **Performance:** Bulk POST should be supported to avoid N+1 API calls for multiple charges.

## 4. Deposits API
- **Endpoint:** `/api/deposits/`
- **Methods:** GET, POST
- **Purpose:** Record advance payments.
- **Validation:** Requires active admission.
- **Database impact:** Atomic transaction creating `finance_deposit` and generating a receipt number.

## 5. Master Data API
- **Endpoint:** `/api/masters/beds/`
- **Methods:** GET
- **Purpose:** Fetch bed status for dropdowns and dashboards.
- **Performance:** High read volume. Should be cached if possible, or extremely optimized.
