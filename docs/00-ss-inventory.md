# Screenshot Inventory

## Root Folder (/SS)
Purpose: Contains the main transactional and operational screens for hospital workflows such as admission, billing, and operation tracking.
Screens: 
- Add-Visit- Procedure Charges Entry.jpg
- Billing.jpg
- Deposite Entry.jpg
- Discharge Carde.jpg
- E_billing.jpg
- F_Bill.jpg
- Indoor Option.jpg
- Indoor Register.jpg
- Investigation To Ordered.jpg
- IPD Summary Charge.jpg
- Operation Entry By Package.jpg
- Operation Entry.jpg
- Ot Entry.jpg
- Part Payment.jpg
- Patient Past Billing History.jpg
- PD.jpg
- Room Charges.jpg
- Room Status.jpg

Workflow: Core Patient Journey (Admission -> Services/Operations -> Billing -> Discharge)
Dependencies: Master data (OPD/IPD configurations, Rooms, Doctors, Charges).

### Screenshot: Indoor Register.jpg
Filename: Indoor Register.jpg
Purpose: Patient admission into the Inpatient Department (IPD).
Visible fields: IPDType, Prefix, IPD No., Bed No., Room Charge As, DOA, Time, Patient Name, Registration, UHID, Marital Status, Birth Date, Age, Wt., Sex, Communication No, Under Care Dr, MediClaim (Company Name, Policy No), MLC Booking Details, Diagnosis, Package, Date of Surgery, Surgery/Procedure, Remarks, Diet, Notes.
Visible actions: Save, Update, Delete, Cancel, Print (Multi Sticker, Folder, Gate Pass, Sticker).
Tables: None on this screen directly, but acts as a form.
Navigation: Master, OPD, Indoor, Diagnostics Report, Clinical, Certificate, Report, Stock, Window, Utility, Exit.
Possible backend requirement: Patient creation/lookup, IPD admission record creation.
Possible database entities: Patient, IPD_Admission, Doctor, Bed, Room, Insurance_Policy.
Unknowns: How is "IPDType" distinct from "Room Charge As"? What does "Folder" or "Gate Pass" print do?

### Screenshot: Billing.jpg
Filename: Billing.jpg
Purpose: Creating or viewing a bill for an OPD/IPD patient.
Visible fields: Patient Name, Indoor No, Room Type, Reference Dr, Company Name, Total Amt, Discount, Net Amt, Received Amt, Balance Amt, Notes.
Visible actions: Save, Print, Cancel, Receipt Detail, Patient Past Info, Delete Multiple Test By OTP.
Tables: Details | Charges | Professional Fees To Dr.
Navigation: Same as root menu.
Possible backend requirement: Aggregation of all charges, calculating discounts, taking OTP for deletion of charges.
Possible database entities: Bill, Bill_Item, Patient, Discount_Authority.
Unknowns: OTP validation process for deleting charges.

### Screenshot: Deposite Entry.jpg
Filename: Deposite Entry.jpg
Purpose: Capturing advance payments or deposits from IPD patients.
Visible fields: Patient Name, Patient Code, Deposit Amount, Type, Date, Mode (Cash), Prefix, Remarks.
Visible actions: Add, Print.
Tables: Rec. No, Date, Amount Taken By, Pay By, Remarks, DepositType, DepositRemark, Patient, Patient Code.
Possible backend requirement: Deposit transaction processing.
Possible database entities: Deposit, Patient, IPD_Admission.
Unknowns: Bank transfer or digital payment methods.

### Screenshot: Operation Entry.jpg
Filename: Operation Entry.jpg
Purpose: Recording charges and details for operations/surgeries.
Visible fields: Date, Operation Group Name, Amount, Operation Type, Charge Type, Dr. Name, Notes.
Visible actions: Exit (and likely a Save action not clearly captured).
Tables: Date | OperationGroup | ChargeType | Dr | GroupName | Rate | EntBy | AMTTYPE | Notes | Company.
Possible backend requirement: Link operations to IPD billing.
Possible database entities: Operation_Record, Doctor, Charge_Type, Operation_Group.
Unknowns: Interaction with OT scheduling.

### Screenshot: Room Charges.jpg
Filename: Room Charges.jpg
Purpose: Logging daily room charges for an indoor patient.
Visible fields: Patient Name, ID, Take Rate Of Company, Date, Bed No, Type, Room Rate, GST Amount.
Visible actions: Save, Exit.
Tables: Date | Bed No | Type | Net Room | GST Amount | Net GST | Company.
Possible backend requirement: Automated or manual room charge generation.
Possible database entities: Room_Charge, Bed, Room_Type.
Unknowns: Is this an automated cron job or manually entered daily?

### Screenshot: Investigation To Ordered.jpg
Filename: Investigation To Ordered.jpg
Purpose: Ordering lab tests or diagnostics for an indoor patient.
Visible fields: Id, Indoor No, Date, Time, Patient, UHID, Prepare By, Investigation Name.
Visible actions: Clear, Save, Print, View, Exit.
Tables: List of admitted patients (Indoor No, Patient Name, Bills & Receipt Generated status).
Possible backend requirement: Queueing investigations.
Possible database entities: Investigation_Order, Patient, Investigation_Master.
Unknowns: Integration with external LIMS.

## Folder: Certificate
Purpose: Generation of medical and legal certificates.
Screens: Deth Certi.jpg, Medical Certi.jpg, MLC Certificate.jpg, Open Format Certificate.jpg
Workflow: Post-treatment or discharge documentation.
Dependencies: Patient data, Doctor details.

## Folder: Investigation Report
Purpose: Viewing or entering diagnostic reports.
Screens: Echo Report.jpg, Short Form Master.jpg, Template Master.jpg, Today Report Dasbord.jpg
Workflow: Diagnostics.
Dependencies: Ordered Investigations.

## Folder: Master
Purpose: Core reference and configuration data for the hospital.
Screens: Clinical.jpg, Medicine Master.jpg, Standerd Prec. Master.jpg
Subfolders: IPD, OPD
Workflow: System setup and master data management.

### Subfolder: Master/IPD
Purpose: Inpatient configuration.
Screens: Advice Master.jpg, Bed Master.jpg, Operation Charges Master.jpg, Room Type Master.jpg, Visit - Add- Procedure - master.jpg, Visit Type Main Group Master.jpg

### Subfolder: Master/OPD
Purpose: Outpatient configuration.
Screens: Category.jpg, Charges Master.jpg, Department Master.jpg, Dr Master.jpg, Insurance Company Master.jpg, OPD ChargesProfile or package.jpg

## Folder: Utility
Purpose: General utilities and helpers.
Screens: Contact List.jpg, Inter Come.jpg, Utility.jpg
