from django.db import models


class HospitalBranchRecord(models.Model):
    branch_id = models.CharField(max_length=64, unique=True, db_index=True)
    code = models.CharField(max_length=32, unique=True, db_index=True)
    name = models.CharField(max_length=255)
    city = models.CharField(max_length=128, blank=True, default="")
    phone = models.CharField(max_length=64, blank=True, default="")
    is_primary = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    raw_payload = models.JSONField(default=dict)
    updated_at = models.DateTimeField(auto_now=True)


class HospitalRoleRecord(models.Model):
    role_id = models.CharField(max_length=64, unique=True, db_index=True)
    name = models.CharField(max_length=150)
    landing_route = models.CharField(max_length=128, default="/hospital-dashboard")
    is_system = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    permissions = models.JSONField(default=dict)
    raw_payload = models.JSONField(default=dict)


class HospitalStaffRecord(models.Model):
    user_id = models.CharField(max_length=64, unique=True, db_index=True)
    username = models.CharField(max_length=128, unique=True, db_index=True)
    full_name = models.CharField(max_length=255)
    role_id = models.CharField(max_length=64, db_index=True)
    department = models.CharField(max_length=128, blank=True, default="")
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    is_active = models.BooleanField(default=True)
    password_hash = models.CharField(max_length=255)
    raw_payload = models.JSONField(default=dict)


class HospitalPatientRecord(models.Model):
    uhid = models.CharField(max_length=64, unique=True, db_index=True)
    full_name = models.CharField(max_length=255, db_index=True)
    mobile = models.CharField(max_length=32, blank=True, default="", db_index=True)
    gender = models.CharField(max_length=32, blank=True, default="")
    age = models.CharField(max_length=32, blank=True, default="")
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    created_at_iso = models.CharField(max_length=64, blank=True, default="", db_index=True)
    raw_payload = models.JSONField(default=dict)


class HospitalAdmissionRecord(models.Model):
    admission_id = models.CharField(max_length=64, unique=True, db_index=True)
    ipd_no = models.CharField(max_length=64, db_index=True)
    uhid = models.CharField(max_length=64, db_index=True)
    bed_number = models.CharField(max_length=64, blank=True, default="")
    status = models.CharField(max_length=32, default="Admitted", db_index=True)
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    raw_payload = models.JSONField(default=dict)


class HospitalBillRecord(models.Model):
    bill_id = models.CharField(max_length=64, unique=True, db_index=True)
    invoice_no = models.CharField(max_length=64, db_index=True)
    uhid = models.CharField(max_length=64, db_index=True)
    bill_type = models.CharField(max_length=32, default="OPD", db_index=True)
    net_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    amount_received = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    due_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    raw_payload = models.JSONField(default=dict)


class HospitalAppointmentRecord(models.Model):
    appointment_id = models.CharField(max_length=64, unique=True, db_index=True)
    token_no = models.CharField(max_length=32, db_index=True)
    uhid = models.CharField(max_length=64, blank=True, default="", db_index=True)
    patient_name = models.CharField(max_length=255)
    doctor_name = models.CharField(max_length=255, db_index=True)
    appointment_date = models.CharField(max_length=32, db_index=True)
    status = models.CharField(max_length=32, default="Scheduled", db_index=True)
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    raw_payload = models.JSONField(default=dict)


class BloodBankUnitRecord(models.Model):
    unit_id = models.CharField(max_length=64, unique=True, db_index=True)
    bag_no = models.CharField(max_length=64, unique=True, db_index=True)
    blood_group = models.CharField(max_length=16, db_index=True)
    component = models.CharField(max_length=64, db_index=True)
    expiry_date = models.CharField(max_length=32, db_index=True)
    status = models.CharField(max_length=32, default="Available", db_index=True)
    reserved_uhid = models.CharField(max_length=64, blank=True, default="")
    branch_code = models.CharField(max_length=32, default="MAIN", db_index=True)
    raw_payload = models.JSONField(default=dict)


class HospitalAuditLogRecord(models.Model):
    event_id = models.CharField(max_length=64, unique=True, db_index=True)
    timestamp_iso = models.CharField(max_length=64, db_index=True)
    username = models.CharField(max_length=128, db_index=True)
    action = models.CharField(max_length=128, db_index=True)
    module = models.CharField(max_length=128, db_index=True)
    success = models.BooleanField(default=True)
    raw_payload = models.JSONField(default=dict)
