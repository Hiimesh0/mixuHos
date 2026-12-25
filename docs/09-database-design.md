# Database Design

Initial proposed database design based on SS entity discovery.

## Table: patient_patient
- **Purpose:** Core demographic data.
- **Primary key:** `id` (INT, Auto Increment)
- **Important fields:** `uhid` (Unique string), `first_name`, `last_name`, `dob`, `gender`, `mobile`.
- **Indexes:** `uhid`, `mobile`, `last_name`.
- **Audit requirements:** Track changes to demographics.

## Table: ipd_admission
- **Purpose:** Track a patient's stay in the hospital.
- **Primary key:** `id`
- **Foreign keys:** `patient_id` -> patient_patient, `bed_id` -> master_bed, `doctor_id` -> master_doctor.
- **Important fields:** `ipd_no` (Unique string), `admission_date`, `discharge_date`, `status` (Admitted, Discharged).
- **Indexes:** `ipd_no`, `status`.

## Table: master_bed
- **Purpose:** Track physical hospital beds.
- **Primary key:** `id`
- **Foreign keys:** `room_id` -> master_room.
- **Important fields:** `bed_no`, `status` (Occupied, Available, Maintenance).
- **Relationships:** One-to-One active admission.

## Table: finance_deposit
- **Purpose:** Record advance payments.
- **Primary key:** `id`
- **Foreign keys:** `patient_id` -> patient_patient, `admission_id` -> ipd_admission.
- **Important fields:** `amount` (DECIMAL), `mode` (Cash, Bank), `date`, `receipt_no`.
- **Audit requirements:** Immutable after creation. Reversals must be tracked via separate negative entry.

## Table: finance_charge
- **Purpose:** Line item charges for any service provided.
- **Primary key:** `id`
- **Foreign keys:** `admission_id` -> ipd_admission.
- **Important fields:** `charge_date`, `description`, `amount` (DECIMAL), `qty`, `net_amount` (DECIMAL).
- **Indexes:** `admission_id`.

## Table: finance_bill
- **Purpose:** Aggregated final bill.
- **Primary key:** `id`
- **Foreign keys:** `admission_id` -> ipd_admission.
- **Important fields:** `bill_no`, `total_amount` (DECIMAL), `discount` (DECIMAL), `net_amount` (DECIMAL), `status` (Paid, Unpaid).
