# API Requirements (Patient Registration)

APIs required to support the `PD.jpg` screen.

## 1. Create Patient
- **Endpoint:** `POST /api/v1/patients/`
- **Purpose:** Save a new patient registration and generate a UHID.
- **Request Body:** JSON matching the `patient_patient` table fields.
- **Response:** `201 Created` with generated `uhid` and patient `id`.
- **Validation:** 
  - `first_name` cannot be empty.
  - `mobile` must be valid length.
  - `hospital_dr_id` must exist.
  - `age_value` must be > 0.

## 2. Update Patient
- **Endpoint:** `PUT /api/v1/patients/{id}/`
- **Purpose:** Update existing patient details when "Update" is clicked.

## 3. Upload Photograph
- **Endpoint:** `POST /api/v1/patients/{id}/upload-photo/`
- **Content-Type:** `multipart/form-data`
- **Purpose:** Upload and attach a photograph to a patient.

## 4. Get Master Data (Dropdowns)
- **Endpoint:** `GET /api/v1/masters/registration-options/`
- **Purpose:** Fetch lists for dropdowns (Doctors, Religions, Marital Statuses, States, Cities) in a single call to populate the UI fast.
