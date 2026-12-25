# Data Flow

The inferred movement of data between screens:

## IPD Admission Flow
1. **Patient Registration:** A new patient is registered (likely OPD or direct IPD) generating a UHID.
2. **IPD Admission (`Indoor Register.jpg`):** Patient is admitted, generating an IPD No and allocating a Bed.
3. **Room Status Update (`Room Status.jpg`):** The allocated bed status changes to "Occupied".

## Clinical & Billing Flow
1. **Service Provision (`Operation Entry.jpg`, `Add-Visit- Procedure Charges Entry.jpg`, `Room Charges.jpg`):** Doctors visit, procedures are done, or room days accumulate.
2. **Charge Aggregation (`IPD Summary Charge.jpg`):** All individual services are aggregated against the IPD No.
3. **Advance Payments (`Deposite Entry.jpg`):** Patient makes part payments.
4. **Final Billing (`Billing.jpg`):** Net Amount is calculated as (Total Charges - Discounts - Total Deposits).
5. **Receipt Generation (`F_Bill.jpg`, `E_billing.jpg`):** Payment is collected and receipt printed.

## Diagnostic Flow
1. **Investigation Order (`Investigation To Ordered.jpg`):** Doctor orders a test against an IPD No.
2. **Report Generation (`Investigation Report` folder):** Lab tech performs test and enters values into a Template.
3. **Report Delivery (`Today Report Dasbord.jpg`):** Results are available for printing or viewing by the doctor.

## Discharge Flow
1. **Discharge Summary (`Discharge Carde.jpg`):** Doctor writes Clinical Summary, Condition on Discharge, and Advice.
2. **Billing Clearance:** Discharge is likely blocked until the bill is settled (assumed, needs confirmation).
3. **Room Release:** The bed status returns to Unoccupied.
