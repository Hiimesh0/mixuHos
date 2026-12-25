# Entity Discovery

Entities inferred from the screenshots:

### Patient
- **Where discovered:** `Indoor Register.jpg`, `Billing.jpg`
- **Fields visible:** First Name, Middle Name, Last Name, UHID, Marital Status, Birth Date, Age, Weight, Sex, Mobile, Residence, Office, Email.
- **Relationships suspected:** One-to-Many with IPD_Admission, Bills.
- **Confidence:** HIGH

### IPD_Admission (Indoor)
- **Where discovered:** `Indoor Register.jpg`
- **Fields visible:** IPD No, Prefix, Bed No, DOA, Time, Under Care Dr, MLC Booking Dt, Police St Name, Diagnosis.
- **Relationships suspected:** Belongs to Patient, Has One Bed.
- **Confidence:** HIGH

### Doctor
- **Where discovered:** `Master/OPD/Dr Master.jpg`, `Operation Entry.jpg`, `Indoor Register.jpg`
- **Fields visible:** Doctor Name (Ref Dr, Under Care Dr).
- **Relationships suspected:** Assigned to Admissions, Performs Operations.
- **Confidence:** HIGH

### Room & Bed
- **Where discovered:** `Master/IPD/Bed Master.jpg`, `Room Status.jpg`
- **Fields visible:** Room Type (IC, DC), Bed No, Room Rate.
- **Relationships suspected:** Room has Many Beds. Bed has One Admission (currently).
- **Confidence:** HIGH

### Deposit
- **Where discovered:** `Deposite Entry.jpg`
- **Fields visible:** Deposit Type, Amount, Mode, Date, Remarks, Taken By.
- **Relationships suspected:** Belongs to IPD_Admission / Patient.
- **Confidence:** HIGH

### Bill & Bill Item
- **Where discovered:** `Billing.jpg`, `Room Charges.jpg`
- **Fields visible:** Total Amt, Discount, Net Amt, Details, Charges, Professional Fees.
- **Relationships suspected:** Bill has Many Bill Items.
- **Confidence:** HIGH

### Operation_Record
- **Where discovered:** `Operation Entry.jpg`
- **Fields visible:** Date, Operation Group Name, Amount, Operation Type, Dr. Name.
- **Relationships suspected:** Belongs to IPD_Admission.
- **Confidence:** HIGH

### Investigation_Order
- **Where discovered:** `Investigation To Ordered.jpg`
- **Fields visible:** Investigation Name, Date, Prepare By.
- **Relationships suspected:** Belongs to Patient.
- **Confidence:** HIGH

### Insurance_Company (MediClaim / TPA)
- **Where discovered:** `Master/OPD/Insurance Company Master.jpg`, `Indoor Register.jpg`
- **Fields visible:** Company Name, Policy No, Cashless Flag.
- **Relationships suspected:** Linked to Admission.
- **Confidence:** MEDIUM
