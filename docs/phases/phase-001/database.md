# Database Requirements (Patient Registration)

Only the tables necessary for `PD.jpg` are documented here.

## Table: patient_patient

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | INT | Primary Key, Auto Increment | Internal ID |
| `uhid` | VARCHAR(20) | Unique, Not Null | Hospital ID |
| `registration_date` | DATETIME | Not Null | Maps to 1StRegDate |
| `case_date` | DATETIME | Not Null | Maps to Case Dt |
| `category` | VARCHAR(50) | | e.g., NEW |
| `first_name` | VARCHAR(100) | Not Null | |
| `middle_name` | VARCHAR(100) | | |
| `last_name` | VARCHAR(100) | | |
| `dob` | DATE | | |
| `age_value` | INT | Not Null | |
| `age_unit` | VARCHAR(10) | Not Null | Days, Months, Years |
| `gender` | VARCHAR(20) | | |
| `language` | VARCHAR(50) | | |
| `religion` | VARCHAR(50) | | |
| `weight` | DECIMAL(5,2) | | |
| `height` | DECIMAL(5,2) | | |
| `marital_status` | VARCHAR(50) | | |
| `wedding_date` | DATE | | |
| `hospital_dr_id` | INT | Foreign Key | Refers to `master_doctor` |
| `reference_by` | VARCHAR(255) | | Could also be an FK |
| `mobile` | VARCHAR(20) | Not Null | |
| `residence_phone` | VARCHAR(20) | | |
| `office_phone` | VARCHAR(20) | | |
| `other_phone` | VARCHAR(20) | | |
| `email` | VARCHAR(255) | | |
| `auto_sms` | BOOLEAN | Default True | |
| `address` | TEXT | | |
| `area` | VARCHAR(100) | | |
| `city` | VARCHAR(100) | | |
| `state` | VARCHAR(100) | | |
| `pin_code` | VARCHAR(20) | | |
| `estimate` | VARCHAR(255) | | |
| `aadhar_no` | VARCHAR(20) | | |
| `pan_no` | VARCHAR(20) | | |
| `membership_id` | VARCHAR(50) | | |
| `employee_id` | VARCHAR(50) | | |
| `occupation` | VARCHAR(100) | | |
| `spouse_occupation` | VARCHAR(100) | | |
| `company_name` | VARCHAR(100) | | |
| `education` | VARCHAR(100) | | |
| `mediclaim` | VARCHAR(100) | | |
| `remark` | TEXT | | |
| `photograph_url`| VARCHAR(255) | | Path to uploaded image |

## Table: master_doctor
*Stub table for foreign key reference.*
- `id` (PK)
- `name`
- `specialization`
