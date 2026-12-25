import json
import os
from decimal import Decimal
from pathlib import Path
from typing import Any, List

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from patients.models import (
    BloodBankUnitRecord,
    HospitalAdmissionRecord,
    HospitalAppointmentRecord,
    HospitalAuditLogRecord,
    HospitalBillRecord,
    HospitalBranchRecord,
    HospitalPatientRecord,
    HospitalRoleRecord,
    HospitalStaffRecord,
)


def _load_collection(data_dir: Path, filename: str, root_key: str) -> List[dict]:
    path = data_dir / filename
    if not path.exists():
        return []
    raw: Any = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, list):
        return raw
    if isinstance(raw, dict) and isinstance(raw.get(root_key), list):
        return raw[root_key]
    return []


class Command(BaseCommand):
    help = "Idempotently migrate Mixu Hospital MIXU_DATA_DIR/*.json records into configured SQL database (SQLite/PostgreSQL)."

    def add_arguments(self, parser):
        parser.add_argument("--data-dir", dest="data_dir", default="", help="Override source JSON directory.")

    def handle(self, *args, **options):
        if not settings.DATABASES or "default" not in settings.DATABASES:
            raise CommandError(
                "No SQL database configured. Set MIXU_DB_ENGINE=sqlite or MIXU_DB_ENGINE=postgresql first."
            )

        data_dir_arg = (options.get("data_dir") or "").strip()
        if data_dir_arg:
            data_dir = Path(data_dir_arg)
        elif os.environ.get("MIXU_DATA_DIR"):
            data_dir = Path(os.environ["MIXU_DATA_DIR"])
        else:
            data_dir = Path(settings.BASE_DIR) / "data"

        if not data_dir.exists():
            raise CommandError(f"Data directory not found: {data_dir}")

        counts = {}
        with transaction.atomic():
            branches = _load_collection(data_dir, "branches.json", "branches")
            for b in branches:
                bid = str(b.get("id") or b.get("code") or "")
                if not bid:
                    continue
                HospitalBranchRecord.objects.update_or_create(
                    branch_id=bid,
                    defaults={
                        "code": str(b.get("code") or bid),
                        "name": str(b.get("name") or bid),
                        "city": str(b.get("city") or ""),
                        "phone": str(b.get("phone") or ""),
                        "is_primary": bool(b.get("is_primary", False)),
                        "is_active": bool(b.get("is_active", True)),
                        "raw_payload": b,
                    },
                )
            counts["branches"] = len(branches)

            roles = _load_collection(data_dir, "roles.json", "roles")
            for r in roles:
                rid = str(r.get("id") or "")
                if not rid:
                    continue
                HospitalRoleRecord.objects.update_or_create(
                    role_id=rid,
                    defaults={
                        "name": str(r.get("name") or rid),
                        "landing_route": str(r.get("landing_route") or "/hospital-dashboard"),
                        "is_system": bool(r.get("is_system", False)),
                        "is_active": bool(r.get("is_active", True)),
                        "permissions": r.get("permissions") if isinstance(r.get("permissions"), dict) else {},
                        "raw_payload": r,
                    },
                )
            counts["roles"] = len(roles)

            users = _load_collection(data_dir, "users.json", "users")
            for u in users:
                uid = str(u.get("id") or u.get("username") or "")
                if not uid:
                    continue
                HospitalStaffRecord.objects.update_or_create(
                    user_id=uid,
                    defaults={
                        "username": str(u.get("username") or uid),
                        "full_name": str(u.get("full_name") or ""),
                        "role_id": str(u.get("role_id") or ""),
                        "department": str(u.get("department") or ""),
                        "branch_code": str(u.get("branch_code") or "MAIN"),
                        "is_active": bool(u.get("is_active", True)),
                        "password_hash": str(u.get("password_hash") or ""),
                        "raw_payload": u,
                    },
                )
            counts["users"] = len(users)

            patients = _load_collection(data_dir, "patients.json", "patients")
            for p in patients:
                uhid = str(p.get("uhid") or p.get("id") or "")
                if not uhid:
                    continue
                full_name = " ".join(
                    part.strip()
                    for part in [str(p.get("firstName") or ""), str(p.get("middleName") or ""), str(p.get("lastName") or "")]
                    if part.strip()
                ) or str(p.get("patientName") or uhid)
                HospitalPatientRecord.objects.update_or_create(
                    uhid=uhid,
                    defaults={
                        "full_name": full_name,
                        "mobile": str(p.get("mobile") or ""),
                        "gender": str(p.get("sex") or p.get("gender") or ""),
                        "age": str(p.get("age") or ""),
                        "branch_code": str(p.get("branch_code") or "MAIN"),
                        "created_at_iso": str(p.get("createdAt") or ""),
                        "raw_payload": p,
                    },
                )
            counts["patients"] = len(patients)

            admissions = _load_collection(data_dir, "admissions.json", "admissions")
            for a in admissions:
                aid = str(a.get("id") or a.get("ipd_no") or "")
                if not aid:
                    continue
                HospitalAdmissionRecord.objects.update_or_create(
                    admission_id=aid,
                    defaults={
                        "ipd_no": str(a.get("ipd_no") or a.get("admission_no") or aid),
                        "uhid": str(a.get("uhid") or a.get("patient_id") or ""),
                        "bed_number": str(a.get("bed_number") or ""),
                        "status": str(a.get("status") or "Admitted"),
                        "branch_code": str(a.get("branch_code") or "MAIN"),
                        "raw_payload": a,
                    },
                )
            counts["admissions"] = len(admissions)

            bills = _load_collection(data_dir, "bills.json", "bills")
            for b in bills:
                bid = str(b.get("id") or b.get("invoiceNo") or "")
                if not bid:
                    continue
                HospitalBillRecord.objects.update_or_create(
                    bill_id=bid,
                    defaults={
                        "invoice_no": str(b.get("invoiceNo") or b.get("billNo") or bid),
                        "uhid": str(b.get("uhid") or b.get("patientId") or ""),
                        "bill_type": str(b.get("billType") or "OPD"),
                        "net_amount": Decimal(str(b.get("netAmount") or b.get("netPayable") or 0)),
                        "amount_received": Decimal(str(b.get("amountReceived") or b.get("totalReceived") or 0)),
                        "due_amount": Decimal(str(b.get("dueAmount") or b.get("balanceDue") or 0)),
                        "branch_code": str(b.get("branch_code") or "MAIN"),
                        "raw_payload": b,
                    },
                )
            counts["bills"] = len(bills)

            appointments = _load_collection(data_dir, "appointments.json", "appointments")
            for ap in appointments:
                apid = str(ap.get("id") or "")
                if not apid:
                    continue
                HospitalAppointmentRecord.objects.update_or_create(
                    appointment_id=apid,
                    defaults={
                        "token_no": str(ap.get("token_no") or ""),
                        "uhid": str(ap.get("uhid") or ""),
                        "patient_name": str(ap.get("patient_name") or ""),
                        "doctor_name": str(ap.get("doctor_name") or ""),
                        "appointment_date": str(ap.get("appointment_date") or ""),
                        "status": str(ap.get("status") or "Scheduled"),
                        "branch_code": str(ap.get("branch_code") or "MAIN"),
                        "raw_payload": ap,
                    },
                )
            counts["appointments"] = len(appointments)

            blood_units = _load_collection(data_dir, "blood_bank.json", "units")
            for bu in blood_units:
                uid = str(bu.get("id") or "")
                if not uid:
                    continue
                BloodBankUnitRecord.objects.update_or_create(
                    unit_id=uid,
                    defaults={
                        "bag_no": str(bu.get("bag_no") or uid),
                        "blood_group": str(bu.get("blood_group") or ""),
                        "component": str(bu.get("component") or ""),
                        "expiry_date": str(bu.get("expiry_date") or ""),
                        "status": str(bu.get("status") or "Available"),
                        "reserved_uhid": str(bu.get("reserved_uhid") or ""),
                        "branch_code": str(bu.get("branch_code") or "MAIN"),
                        "raw_payload": bu,
                    },
                )
            counts["blood_bank"] = len(blood_units)

            audit_logs = _load_collection(data_dir, "audit_logs.json", "logs")
            for ev in audit_logs:
                eid = str(ev.get("id") or "")
                if not eid:
                    continue
                HospitalAuditLogRecord.objects.update_or_create(
                    event_id=eid,
                    defaults={
                        "timestamp_iso": str(ev.get("timestamp") or ""),
                        "username": str(ev.get("username") or ""),
                        "action": str(ev.get("action") or ""),
                        "module": str(ev.get("module") or ""),
                        "success": bool(ev.get("success", True)),
                        "raw_payload": ev,
                    },
                )
            counts["audit_logs"] = len(audit_logs)

        self.stdout.write(json.dumps({"migrated_from": str(data_dir), "counts": counts}, indent=2))
