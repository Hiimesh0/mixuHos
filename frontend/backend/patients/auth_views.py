"""
Role-Based Access Control (RBAC), User Management, Authentication,
Security Audit Logs, and Demo Request Provisioning for Mixu Hospital Management System.
"""

import os
import json
import uuid
import hashlib
import hmac
import logging
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from typing import Dict, Any, List

from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .security import create_session, revoke_token, revoke_user_sessions

logger = logging.getLogger(__name__)
IST = ZoneInfo("Asia/Kolkata")

DATA_DIR = os.environ.get("MIXU_DATA_DIR") or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")

ROLES_FILE = os.path.join(DATA_DIR, "roles.json")
USERS_FILE = os.path.join(DATA_DIR, "users.json")
AUDIT_LOGS_FILE = os.path.join(DATA_DIR, "audit_logs.json")
DEMO_REQUESTS_FILE = os.path.join(DATA_DIR, "demo_requests.json")


def _active_data_dir() -> str:
    return os.environ.get("MIXU_DATA_DIR") or DATA_DIR


def _roles_file() -> str:
    default_path = os.path.join(DATA_DIR, "roles.json")
    return ROLES_FILE if ROLES_FILE != default_path else os.path.join(_active_data_dir(), "roles.json")


def _users_file() -> str:
    default_path = os.path.join(DATA_DIR, "users.json")
    return USERS_FILE if USERS_FILE != default_path else os.path.join(_active_data_dir(), "users.json")


def _audit_logs_file() -> str:
    default_path = os.path.join(DATA_DIR, "audit_logs.json")
    return AUDIT_LOGS_FILE if AUDIT_LOGS_FILE != default_path else os.path.join(_active_data_dir(), "audit_logs.json")


def _demo_requests_file() -> str:
    default_path = os.path.join(DATA_DIR, "demo_requests.json")
    return DEMO_REQUESTS_FILE if DEMO_REQUESTS_FILE != default_path else os.path.join(_active_data_dir(), "demo_requests.json")


def _actor(request) -> tuple:
    user = getattr(request, "user", None)
    if user and getattr(user, "is_authenticated", False):
        return (
            getattr(user, "id", "") or "unknown",
            getattr(user, "username", "") or "unknown",
            getattr(user, "role_id", "") or "unknown",
        )
    return ("anonymous", "anonymous", "none")


def _read_json(fpath: str, default: Any = None) -> Any:
    if not os.path.exists(fpath):
        return default if default is not None else []
    try:
        with open(fpath, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as exc:
        logger.error("Error reading JSON from %s: %s", fpath, exc)
        return default if default is not None else []


def _write_json(fpath: str, data: Any) -> bool:
    os.makedirs(os.path.dirname(fpath), exist_ok=True)
    temp_file = f"{fpath}.tmp"
    try:
        with open(temp_file, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        os.replace(temp_file, fpath)
        return True
    except Exception as exc:
        logger.error("Error writing JSON to %s: %s", fpath, exc)
        if os.path.exists(temp_file):
            try:
                os.remove(temp_file)
            except OSError:
                pass
        return False


def hash_password(password: str, salt: str = None) -> str:
    """PBKDF2-HMAC-SHA256 password hashing with unique salt."""
    if not salt:
        salt = uuid.uuid4().hex
    pwd_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100000
    ).hex()
    return f"{salt}${pwd_hash}"


def verify_password(plain_password: str, stored_hash: str) -> bool:
    """Verifies plain password against stored salt$hash."""
    try:
        if not stored_hash or "$" not in stored_hash:
            return False
        salt, expected_hash = stored_hash.split("$", 1)
        computed_hash = hashlib.pbkdf2_hmac(
            "sha256",
            plain_password.encode("utf-8"),
            salt.encode("utf-8"),
            100000
        ).hex()
        return hmac.compare_digest(expected_hash, computed_hash)
    except Exception:
        return False


def log_audit_event(user_id: str, username: str, role: str, action: str, module: str,
                    record_id: str = None, success: bool = True, details: str = ""):
    """Appends an immutable security audit event."""
    try:
        logs_file = _audit_logs_file()
        logs = _read_json(logs_file, [])
        event = {
            "id": f"AUD-{uuid.uuid4().hex[:12].upper()}",
            "timestamp": datetime.now(IST).isoformat(),
            "user_id": user_id,
            "username": username,
            "role": role,
            "action": action,
            "module": module,
            "record_id": record_id or "",
            "success": success,
            "details": details
        }
        logs.insert(0, event)
        if len(logs) > 5000:
            logs = logs[:5000]
        _write_json(logs_file, logs)
    except Exception as exc:
        logger.error("Failed to write audit log: %s", exc)


ALL_PAGES = [
    {"id": "hospital_dashboard", "name": "Hospital Operations Dashboard", "route": "/hospital-dashboard", "category": "General"},
    {"id": "doctor_dashboard", "name": "Doctor Clinical Workbench", "route": "/doctor-dashboard", "category": "Clinical"},
    {"id": "dashboard", "name": "Today Report Dashboard", "route": "/today-report-dashboard", "category": "Diagnostics"},
    {"id": "appointments", "name": "Appointments & OPD Queue", "route": "/appointments", "category": "OPD"},
    {"id": "patient_registration", "name": "Patient Registration", "route": "/patient-registration", "category": "OPD"},
    {"id": "all_patient_history", "name": "All Patient History", "route": "/all-patient-history", "category": "OPD"},
    {"id": "patient_history", "name": "Patient History & EMR", "route": "/patient-history", "category": "Clinical"},
    {"id": "patient_registration_list", "name": "Patient Registration List", "route": "/patient-registration-list", "category": "OPD"},
    {"id": "patient_past_info", "name": "Patient Past Info & Timeline", "route": "/patient-past-info", "category": "Clinical"},
    {"id": "indoor_register", "name": "Indoor Register (Admissions)", "route": "/indoor-register", "category": "IPD"},
    {"id": "indoor_summary", "name": "Indoor Summary Chart", "route": "/indoor-summary", "category": "IPD"},
    {"id": "indoor_option", "name": "Indoor Options & Ward Transfer", "route": "/indoor-option", "category": "IPD"},
    {"id": "nursing_station", "name": "Nursing Station (Vitals & MAR)", "route": "/nursing-station", "category": "IPD"},
    {"id": "dr_visit_procedure", "name": "Dr Visit & Procedure Log", "route": "/dr-visit-procedure", "category": "Clinical"},
    {"id": "inpatient_bill", "name": "Inpatient Comprehensive Bill", "route": "/inpatient-bill", "category": "Billing"},
    {"id": "billing", "name": "OPD Billing Desk", "route": "/billing", "category": "Billing"},
    {"id": "bill_preview", "name": "Bill Preview & Tax Invoice", "route": "/bill-preview", "category": "Billing"},
    {"id": "deposit_entry", "name": "Deposit Entry & Advances", "route": "/deposit-entry", "category": "Billing"},
    {"id": "inpatient_receipt", "name": "Inpatient Payment Receipts", "route": "/inpatient-receipt", "category": "Billing"},
    {"id": "part_payment", "name": "Part-Payment Settlement", "route": "/part-payment", "category": "Billing"},
    {"id": "discharge_card", "name": "Discharge Card & Summary", "route": "/discharge-card", "category": "Clinical"},
    {"id": "room_charges", "name": "Room & Bed Charges", "route": "/room-charges", "category": "IPD"},
    {"id": "room_status", "name": "Room & Ward Status Board", "route": "/room-status", "category": "IPD"},
    {"id": "ot_entry", "name": "OT Entry & Operative Notes", "route": "/ot-entry", "category": "Surgical"},
    {"id": "operation_charges", "name": "Operation Charges Tariff", "route": "/operation-charges", "category": "Surgical"},
    {"id": "accounts", "name": "Accounts & Financial Reports", "route": "/accounts", "category": "Finance"},
    {"id": "finance_operations", "name": "Finance Ops (Refunds, Expenses, Closing, TPA)", "route": "/finance-operations", "category": "Finance"},
    {"id": "pharmacy_dispensing", "name": "Pharmacy Dispensing & Stock", "route": "/pharmacy-dispensing", "category": "Pharmacy"},
    {"id": "lab_queue", "name": "Lab Sample & Verification Queue", "route": "/lab-queue", "category": "Diagnostics"},
    {"id": "investigation_ordered", "name": "Investigation Ordered", "route": "/investigation-ordered", "category": "Diagnostics"},
    {"id": "echo_report", "name": "2D Echocardiography Study", "route": "/echo-report", "category": "Diagnostics"},
    {"id": "bed_master", "name": "Bed Master & Tariffs", "route": "/bed-master", "category": "Masters"},
    {"id": "doctor_master", "name": "Doctor Master Directory", "route": "/doctor-master", "category": "Masters"},
    {"id": "medicine_master", "name": "Medicine & Pharmacy Master", "route": "/medicine-master", "category": "Masters"},
    {"id": "department_master", "name": "Department Master", "route": "/department-master", "category": "Masters"},
    {"id": "room_type_master", "name": "Room Type Master", "route": "/room-type-master", "category": "Masters"},
    {"id": "report_template", "name": "Clinical Report Templates", "route": "/report-template", "category": "Masters"},
    {"id": "standard_prescription_master", "name": "Standard Prescription Master", "route": "/standard-prescription-master", "category": "Masters"},
    {"id": "clinical_notes_template", "name": "Clinical Notes Template", "route": "/clinical-notes-template", "category": "Masters"},
    {"id": "advice_master", "name": "Advice Master", "route": "/advice-master", "category": "Masters"},
    {"id": "operation_group_master", "name": "Operation Group Master", "route": "/operation-group-master", "category": "Masters"},
    {"id": "visiting_type_master", "name": "Visiting Type Master", "route": "/visiting-type-master", "category": "Masters"},
    {"id": "visit_procedure_header_master", "name": "Visit Procedure Header Master", "route": "/visit-procedure-header-master", "category": "Masters"},
    {"id": "opd_patient_category", "name": "OPD Patient Category", "route": "/opd-patient-category", "category": "Masters"},
    {"id": "opd_charges_master", "name": "OPD Charges Master", "route": "/opd-charges-master", "category": "Masters"},
    {"id": "insurance_company_master", "name": "Insurance Company Master", "route": "/insurance-company-master", "category": "Masters"},
    {"id": "opd_charges_profile", "name": "OPD Charges Profile", "route": "/opd-charges-profile", "category": "Masters"},
    {"id": "short_form_master", "name": "Short Form Master", "route": "/short-form-master", "category": "Diagnostics"},
    {"id": "death_certificate", "name": "Death Certificate", "route": "/death-certificate", "category": "Certificates"},
    {"id": "medical_certificate", "name": "Medical Certificate", "route": "/medical-certificate", "category": "Certificates"},
    {"id": "mlc_certificate", "name": "MLC Certificate", "route": "/mlc-certificate", "category": "Certificates"},
    {"id": "certificate_template", "name": "Certificate Template", "route": "/certificate-template", "category": "Certificates"},
    {"id": "contact_list", "name": "Contact Directory", "route": "/contact-list", "category": "Utility"},
    {"id": "intercomm_display", "name": "Intercomm Display", "route": "/intercomm-display", "category": "Utility"},
    {"id": "roles_permissions", "name": "Roles & Granular Permissions", "route": "/roles", "category": "Administration"},
    {"id": "user_management", "name": "User Management", "route": "/users", "category": "Administration"},
    {"id": "demo_requests", "name": "Demo Request Management", "route": "/demo-requests", "category": "Administration"},
    {"id": "audit_logs", "name": "Security Audit Logs", "route": "/audit-logs", "category": "Administration"},
    {"id": "system_health", "name": "System Health & Backup", "route": "/system-health", "category": "Administration"},
    {"id": "enterprise_p3", "name": "Enterprise P3 (Branches, Blood Bank, FHIR)", "route": "/enterprise-p3", "category": "Administration"},
]


def _build_role_matrix(access_pages, create_pages=None, edit_pages=None, delete_pages=None, print_pages=None, export_pages=None, approve_pages=None, dispense_pages=None):
    access_set = set(access_pages)
    create_set = set(create_pages or ())
    edit_set = set(edit_pages or ())
    delete_set = set(delete_pages or ())
    print_set = set(print_pages if print_pages is not None else access_set)
    export_set = set(export_pages or ())
    approve_set = set(approve_pages or ())
    dispense_set = set(dispense_pages or ())
    matrix = {}
    for p in ALL_PAGES:
        pid = p["id"]
        has_access = pid in access_set
        matrix[pid] = {
            "access": has_access,
            "view": has_access,
            "create": pid in create_set,
            "edit": pid in edit_set,
            "delete": pid in delete_set,
            "print": pid in print_set,
            "export": pid in export_set,
            "approve": pid in approve_set,
            "dispense": pid in dispense_set,
        }
    return matrix


def ensure_default_roles_and_users():
    """Initializes standard hospital roles if missing. Optional default demo users are strictly opt-in."""
    roles_file = _roles_file()
    roles = _read_json(roles_file, [])
    all_page_ids = [p["id"] for p in ALL_PAGES]
    full_permissions = {
        pid: {
            "access": True, "view": True, "create": True, "edit": True,
            "delete": True, "print": True, "export": True, "approve": True, "dispense": True,
        }
        for pid in all_page_ids
    }

    hospital_admin_pages = [pid for pid in all_page_ids if pid != "roles_permissions"]
    default_roles = [
        {
            "id": "super_admin",
            "name": "Super Admin",
            "description": "Full institutional authority across all clinical, billing, RBAC, and system configurations.",
            "landing_route": "/hospital-dashboard",
            "is_system": True,
            "is_active": True,
            "permissions": full_permissions,
        },
        {
            "id": "hospital_admin",
            "name": "Hospital Administrator",
            "description": "Operations administrator overseeing clinical departments, staff, billing, and financial reporting without RBAC policy override.",
            "landing_route": "/hospital-dashboard",
            "is_system": True,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=hospital_admin_pages,
                create_pages=[pid for pid in hospital_admin_pages if pid != "audit_logs"],
                edit_pages=[pid for pid in hospital_admin_pages if pid != "audit_logs"],
                delete_pages=[pid for pid in hospital_admin_pages if pid not in ("audit_logs", "user_management")],
                print_pages=hospital_admin_pages,
                export_pages=hospital_admin_pages,
                approve_pages=["accounts", "finance_operations", "demo_requests", "discharge_card", "billing"],
            ),
        },
        {
            "id": "doctor",
            "name": "Consultant Doctor",
            "description": "Clinical staff managing OPD queues, patient history, rounds, prescriptions, Echo, investigations, and discharge.",
            "landing_route": "/doctor-dashboard",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "doctor_dashboard", "appointments", "patient_registration", "all_patient_history",
                    "patient_history", "patient_past_info", "indoor_register", "indoor_summary",
                    "dr_visit_procedure", "discharge_card", "ot_entry", "echo_report",
                    "investigation_ordered", "report_template", "nursing_station",
                    "medical_certificate", "death_certificate", "mlc_certificate",
                ],
                create_pages=[
                    "patient_history", "dr_visit_procedure", "discharge_card", "ot_entry",
                    "echo_report", "investigation_ordered", "medical_certificate",
                    "death_certificate", "mlc_certificate", "appointments",
                ],
                edit_pages=[
                    "patient_history", "dr_visit_procedure", "discharge_card", "ot_entry",
                    "echo_report", "investigation_ordered", "appointments",
                ],
                approve_pages=["echo_report", "discharge_card", "investigation_ordered"],
            ),
        },
        {
            "id": "receptionist",
            "name": "Receptionist / Front Desk",
            "description": "Front-desk personnel handling patient registration, OPD appointments, UHID stickers, and bed lookup.",
            "landing_route": "/patient-registration",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "patient_registration", "appointments", "all_patient_history",
                    "patient_registration_list", "indoor_register", "room_status",
                    "bed_master", "billing", "bill_preview", "contact_list", "intercomm_display",
                ],
                create_pages=["patient_registration", "appointments", "indoor_register", "billing"],
                edit_pages=["patient_registration", "appointments"],
            ),
        },
        {
            "id": "nurse",
            "name": "Staff Nurse / Ward Nurse",
            "description": "Ward nursing personnel managing vitals, MAR administration, indoor summary, and bed status.",
            "landing_route": "/nursing-station",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "nursing_station", "indoor_register", "indoor_summary", "indoor_option",
                    "room_status", "patient_history", "patient_past_info", "dr_visit_procedure",
                    "investigation_ordered", "discharge_card",
                ],
                create_pages=["nursing_station", "patient_history"],
                edit_pages=["nursing_station", "indoor_option"],
            ),
        },
        {
            "id": "pharmacist",
            "name": "Pharmacist",
            "description": "Pharmacy staff dispensing prescriptions, managing medicine master stock and batches.",
            "landing_route": "/pharmacy-dispensing",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "pharmacy_dispensing", "medicine_master", "patient_history",
                    "patient_past_info", "standard_prescription_master", "billing",
                ],
                create_pages=["pharmacy_dispensing", "medicine_master"],
                edit_pages=["pharmacy_dispensing", "medicine_master"],
                dispense_pages=["pharmacy_dispensing"],
            ),
        },
        {
            "id": "lab_technician",
            "name": "Lab / Diagnostic Technician",
            "description": "Laboratory and diagnostic staff handling sample collection, result entry, and verification queues.",
            "landing_route": "/lab-queue",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "lab_queue", "investigation_ordered", "echo_report",
                    "dashboard", "report_template", "patient_past_info", "all_patient_history",
                ],
                create_pages=["lab_queue", "investigation_ordered", "echo_report"],
                edit_pages=["lab_queue", "investigation_ordered", "echo_report"],
                approve_pages=["lab_queue"],
            ),
        },
        {
            "id": "billing_cashier",
            "name": "Billing Executive / Cashier",
            "description": "Front-office cashier handling OPD billing, IPD deposits, receipts, and part-payment settlements.",
            "landing_route": "/billing",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "billing", "bill_preview", "inpatient_bill", "deposit_entry",
                    "inpatient_receipt", "part_payment", "room_charges", "patient_registration",
                    "finance_operations",
                ],
                create_pages=["billing", "inpatient_bill", "deposit_entry", "inpatient_receipt", "part_payment", "finance_operations"],
                edit_pages=["billing", "inpatient_bill", "part_payment"],
            ),
        },
        {
            "id": "accountant",
            "name": "Hospital Accountant",
            "description": "Financial personnel overseeing Billing, Inpatient Invoices, Accounts Dashboard, and Financial Exports.",
            "landing_route": "/accounts",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "accounts", "finance_operations", "hospital_dashboard", "billing", "inpatient_bill",
                    "deposit_entry", "inpatient_receipt", "part_payment", "bill_preview", "room_charges",
                ],
                create_pages=["billing", "inpatient_bill", "deposit_entry", "inpatient_receipt", "part_payment", "finance_operations"],
                edit_pages=["billing", "inpatient_bill", "finance_operations"],
                export_pages=["accounts", "finance_operations"],
                approve_pages=["accounts", "finance_operations"],
            ),
        },
        {
            "id": "it_admin",
            "name": "IT / System Administrator",
            "description": "IT and compliance administrator managing staff accounts, RBAC policies, demo provisioning, audit logs, and backups.",
            "landing_route": "/users",
            "is_system": False,
            "is_active": True,
            "permissions": _build_role_matrix(
                access_pages=[
                    "user_management", "roles_permissions", "audit_logs", "system_health",
                    "enterprise_p3", "demo_requests", "hospital_dashboard", "contact_list", "intercomm_display",
                ],
                create_pages=["user_management", "roles_permissions", "enterprise_p3"],
                edit_pages=["user_management", "roles_permissions", "demo_requests", "enterprise_p3"],
                export_pages=["audit_logs", "system_health", "enterprise_p3"],
                approve_pages=["demo_requests"],
            ),
        },
    ]

    if not roles:
        roles = default_roles
        _write_json(roles_file, roles)
    else:
        existing_ids = {r.get("id") for r in roles}
        default_by_id = {dr["id"]: dr for dr in default_roles}
        added = False
        for dr in default_roles:
            if dr["id"] not in existing_ids:
                roles.append(dr)
                added = True
        for r in roles:
            perms = r.get("permissions")
            if isinstance(perms, dict):
                default_perms = default_by_id.get(r.get("id"), {}).get("permissions", {})
                for pid in all_page_ids:
                    if pid not in perms:
                        perms[pid] = default_perms.get(pid, {
                            "access": False, "view": False, "create": False, "edit": False,
                            "delete": False, "print": False, "export": False, "approve": False, "dispense": False,
                        })
                        added = True
        if added:
            _write_json(roles_file, roles)

    users_file = _users_file()
    users = _read_json(users_file, [])
    if not users and os.environ.get("MIXU_SEED_DEFAULT_USERS") == "true":
        # Default Super Admin account
        super_admin_user = {
            "id": "USR-000001",
            "username": "admin",
            "full_name": "System Administrator",
            "email": "admin@mixuhospital.com",
            "phone": "+91 98765 00001",
            "role_id": "super_admin",
            "password_hash": hash_password("Admin@123"),
            "is_active": True,
            "department": "Administration",
            "employee_id": "EMP-001",
            "created_at": datetime.now().isoformat(),
            "last_login": None
        }
        # Doctor account
        doctor_user = {
            "id": "USR-000002",
            "username": "dr_mahale",
            "full_name": "Dr. Nilesh Mahale",
            "email": "nilesh.mahale@mixuhospital.com",
            "phone": "+91 98765 00002",
            "role_id": "doctor",
            "password_hash": hash_password("Doctor@123"),
            "is_active": True,
            "department": "Cardiology / Medicine",
            "employee_id": "DOC-001",
            "created_at": datetime.now().isoformat(),
            "last_login": None
        }
        # Accountant account
        accountant_user = {
            "id": "USR-000003",
            "username": "accountant",
            "full_name": "Accounts Officer",
            "email": "accounts@mixuhospital.com",
            "phone": "+91 98765 00003",
            "role_id": "accountant",
            "password_hash": hash_password("Accounts@123"),
            "is_active": True,
            "department": "Finance & Accounts",
            "employee_id": "ACC-001",
            "created_at": datetime.now().isoformat(),
            "last_login": None
        }
        users = [super_admin_user, doctor_user, accountant_user]
        _write_json(users_file, users)


class AuthLoginView(APIView):
    """
    POST /api/auth/login/
    Authenticates user, verifies password, generates stateful session token,
    and returns user details with role permissions.
    """
    def post(self, request):
        ensure_default_roles_and_users()
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")

        if not username or not password:
            return Response(
                {"success": False, "error": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        users_file = _users_file()
        users = _read_json(users_file, [])
        user = next((u for u in users if u["username"].lower() == username.lower()), None)

        if not user or not verify_password(password, user.get("password_hash", "")):
            log_audit_event("anonymous", username, "none", "LOGIN_FAILED", "Authentication", success=False, details="Invalid credentials")
            return Response(
                {"success": False, "error": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.get("is_active", True):
            log_audit_event(user["id"], user["username"], user["role_id"], "LOGIN_BLOCKED", "Authentication", success=False, details="Account inactive")
            return Response(
                {"success": False, "error": "This staff account has been deactivated. Contact the administrator."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Retrieve Role permissions and enforce active role
        roles = _read_json(_roles_file(), [])
        role = next((r for r in roles if r["id"] == user["role_id"]), None)
        if not role or not role.get("is_active", True):
            log_audit_event(user["id"], user["username"], user.get("role_id", ""), "LOGIN_BLOCKED", "Authentication", success=False, details="Role inactive or missing")
            return Response(
                {"success": False, "error": "Your assigned hospital role is inactive or missing. Contact the administrator."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Update last login
        user["last_login"] = datetime.now(IST).isoformat()
        _write_json(users_file, users)

        permissions = role.get("permissions", {})
        token = create_session(user)
        log_audit_event(user["id"], user["username"], user["role_id"], "LOGIN_SUCCESS", "Authentication", success=True)

        user_safe = {k: v for k, v in user.items() if k != "password_hash"}
        return Response({
            "success": True,
            "token": token,
            "user": user_safe,
            "role": role,
            "permissions": permissions
        }, status=status.HTTP_200_OK)


class AuthMeView(APIView):
    """
    GET /api/auth/me/
    Returns current authenticated user details and active permissions from verified token.
    """
    def get(self, request):
        ensure_default_roles_and_users()
        principal = getattr(request, "user", None)
        if not principal or not getattr(principal, "is_authenticated", False):
            return Response({"success": False, "error": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        user_safe = {k: v for k, v in principal.user_dict.items() if k != "password_hash"}
        return Response({
            "success": True,
            "user": user_safe,
            "role": principal.role_dict,
            "permissions": principal.permissions,
        })


class AuthLogoutView(APIView):
    """
    POST /api/auth/logout/
    Revokes the active session token immediately.
    """
    def post(self, request):
        uid, uname, urole = _actor(request)
        token = getattr(request, "auth", None)
        if token:
            revoke_token(token)
        log_audit_event(uid, uname, urole, "LOGOUT", "Authentication", success=True)
        return Response({"success": True, "message": "Signed out cleanly."}, status=status.HTTP_200_OK)


class RolesListView(APIView):
    """
    GET /api/roles/
    POST /api/roles/
    Manage system and custom hospital roles with full permission matrices.
    """
    def get(self, request):
        ensure_default_roles_and_users()
        roles = _read_json(_roles_file(), [])
        return Response({
            "success": True,
            "roles": roles,
            "all_pages": ALL_PAGES
        }, status=status.HTTP_200_OK)

    def post(self, request):
        ensure_default_roles_and_users()
        data = request.data
        role_name = data.get("name", "").strip()
        if not role_name:
            return Response({"success": False, "error": "Role name is required."}, status=status.HTTP_400_BAD_REQUEST)

        roles_file = _roles_file()
        roles = _read_json(roles_file, [])
        role_id = (data.get("id") or role_name.lower().replace(" ", "_")).strip()

        if role_id == "super_admin" and not getattr(request.user, "is_super_admin", False):
            return Response({"success": False, "error": "Only Super Admin can manage Super Admin roles."}, status=status.HTTP_403_FORBIDDEN)

        if any(r["id"] == role_id for r in roles):
            return Response({"success": False, "error": f"Role ID '{role_id}' already exists."}, status=status.HTTP_400_BAD_REQUEST)

        new_role = {
            "id": role_id,
            "name": role_name,
            "description": data.get("description", "Custom hospital access role"),
            "is_system": False,
            "is_active": data.get("is_active", True),
            "permissions": data.get("permissions", {})
        }
        roles.append(new_role)
        _write_json(roles_file, roles)

        uid, uname, urole = _actor(request)
        log_audit_event(uid, uname, urole, "CREATE_ROLE", "Roles", record_id=role_id)
        return Response({"success": True, "role": new_role}, status=status.HTTP_201_CREATED)


class RoleDetailView(APIView):
    """
    GET, PUT, DELETE /api/roles/<role_id>/
    """
    def get(self, request, role_id):
        roles = _read_json(_roles_file(), [])
        role = next((r for r in roles if r["id"] == role_id), None)
        if not role:
            return Response({"success": False, "error": "Role not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response({"success": True, "role": role})

    def put(self, request, role_id):
        if role_id == "super_admin" and not getattr(request.user, "is_super_admin", False):
            return Response({"success": False, "error": "Only Super Admin can modify the Super Admin role."}, status=status.HTTP_403_FORBIDDEN)

        roles_file = _roles_file()
        roles = _read_json(roles_file, [])
        role = next((r for r in roles if r["id"] == role_id), None)
        if not role:
            return Response({"success": False, "error": "Role not found."}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        if "name" in data and str(data["name"]).strip():
            role["name"] = str(data["name"]).strip()
        if "description" in data:
            role["description"] = data["description"]
        if "is_active" in data:
            if role_id == "super_admin" and not data["is_active"]:
                return Response({"success": False, "error": "Super Admin role cannot be deactivated."}, status=status.HTTP_400_BAD_REQUEST)
            role["is_active"] = bool(data["is_active"])
        if "permissions" in data and isinstance(data["permissions"], dict):
            role["permissions"] = data["permissions"]

        _write_json(roles_file, roles)
        uid, uname, urole = _actor(request)
        log_audit_event(uid, uname, urole, "UPDATE_ROLE", "Roles", record_id=role_id)
        return Response({"success": True, "role": role})

    def delete(self, request, role_id):
        if role_id == "super_admin":
            return Response({"success": False, "error": "Super Admin role cannot be deleted."}, status=status.HTTP_400_BAD_REQUEST)

        roles_file = _roles_file()
        roles = _read_json(roles_file, [])
        role = next((r for r in roles if r["id"] == role_id), None)
        if not role:
            return Response({"success": False, "error": "Role not found."}, status=status.HTTP_404_NOT_FOUND)

        if role.get("is_system"):
            return Response({"success": False, "error": "Built-in system roles cannot be deleted."}, status=status.HTTP_400_BAD_REQUEST)

        users = _read_json(_users_file(), [])
        if any(u.get("role_id") == role_id for u in users):
            return Response({"success": False, "error": "Cannot delete role because staff members are actively assigned to it."}, status=status.HTTP_400_BAD_REQUEST)

        roles = [r for r in roles if r["id"] != role_id]
        _write_json(roles_file, roles)
        uid, uname, urole = _actor(request)
        log_audit_event(uid, uname, urole, "DELETE_ROLE", "Roles", record_id=role_id)
        return Response({"success": True, "message": "Role successfully deleted."})


class UsersListView(APIView):
    """
    GET /api/users/
    POST /api/users/
    Manage staff accounts with role binding and PBKDF2 password security.
    """
    def get(self, request):
        ensure_default_roles_and_users()
        users = _read_json(_users_file(), [])
        safe_users = [{k: v for k, v in u.items() if k != "password_hash"} for u in users]
        return Response({"success": True, "users": safe_users})

    def post(self, request):
        ensure_default_roles_and_users()
        data = request.data
        username = data.get("username", "").strip()
        full_name = data.get("full_name", "").strip()
        password = data.get("password", "").strip()
        role_id = data.get("role_id", "doctor")

        if not username or not full_name or not password:
            return Response({"success": False, "error": "Username, full name, and password are required."}, status=status.HTTP_400_BAD_REQUEST)

        roles = _read_json(_roles_file(), [])
        if not any(r.get("id") == role_id for r in roles):
            return Response({"success": False, "error": f"Role '{role_id}' does not exist."}, status=status.HTTP_400_BAD_REQUEST)

        if role_id == "super_admin" and not getattr(request.user, "is_super_admin", False):
            return Response({"success": False, "error": "Only Super Admin can create Super Admin accounts."}, status=status.HTTP_403_FORBIDDEN)

        users_file = _users_file()
        users = _read_json(users_file, [])
        if any(u["username"].lower() == username.lower() for u in users):
            return Response({"success": False, "error": f"Username '{username}' is already in use."}, status=status.HTTP_400_BAD_REQUEST)

        user_id = f"USR-{uuid.uuid4().hex[:6].upper()}"
        new_user = {
            "id": user_id,
            "username": username,
            "full_name": full_name,
            "email": data.get("email", ""),
            "phone": data.get("phone", ""),
            "role_id": role_id,
            "password_hash": hash_password(password),
            "is_active": data.get("is_active", True),
            "department": data.get("department", "General"),
            "employee_id": data.get("employee_id", user_id),
            "created_at": datetime.now(IST).isoformat(),
            "last_login": None
        }
        users.append(new_user)
        _write_json(users_file, users)

        uid, uname, urole = _actor(request)
        log_audit_event(uid, uname, urole, "CREATE_USER", "UserManagement", record_id=user_id, details=f"User {username} created with role {role_id}")
        safe_user = {k: v for k, v in new_user.items() if k != "password_hash"}
        return Response({"success": True, "user": safe_user}, status=status.HTTP_201_CREATED)


class UserDetailView(APIView):
    """
    GET, PUT, DELETE /api/users/<user_id>/
    """
    def get(self, request, user_id):
        users = _read_json(_users_file(), [])
        user = next((u for u in users if u["id"] == user_id), None)
        if not user:
            return Response({"success": False, "error": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        safe_user = {k: v for k, v in user.items() if k != "password_hash"}
        return Response({"success": True, "user": safe_user})

    def put(self, request, user_id):
        users_file = _users_file()
        users = _read_json(users_file, [])
        user = next((u for u in users if u["id"] == user_id), None)
        if not user:
            return Response({"success": False, "error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        actor = getattr(request, "user", None)
        actor_is_super = bool(getattr(actor, "is_super_admin", False))
        uid, uname, urole = _actor(request)
        data = request.data

        if user.get("role_id") == "super_admin" and not actor_is_super:
            return Response({"success": False, "error": "Only Super Admin can modify a Super Admin user."}, status=status.HTTP_403_FORBIDDEN)

        if "role_id" in data:
            new_role_id = data["role_id"]
            if new_role_id == "super_admin" and not actor_is_super:
                return Response({"success": False, "error": "Privilege escalation denied: cannot assign Super Admin role."}, status=status.HTTP_403_FORBIDDEN)
            if actor and getattr(actor, "id", None) == user_id and not actor_is_super and new_role_id != user.get("role_id"):
                return Response({"success": False, "error": "You cannot modify your own role."}, status=status.HTTP_403_FORBIDDEN)
            roles = _read_json(_roles_file(), [])
            if not any(r.get("id") == new_role_id for r in roles):
                return Response({"success": False, "error": f"Role '{new_role_id}' does not exist."}, status=status.HTTP_400_BAD_REQUEST)
            if user.get("role_id") == "super_admin" and new_role_id != "super_admin":
                active_supers = [u for u in users if u.get("role_id") == "super_admin" and u.get("is_active", True)]
                if len(active_supers) <= 1:
                    return Response({"success": False, "error": "Cannot downgrade the last active Super Admin account."}, status=status.HTTP_400_BAD_REQUEST)

        must_revoke_sessions = False
        if "full_name" in data:
            user["full_name"] = data["full_name"].strip()
        if "email" in data:
            user["email"] = data["email"].strip()
        if "phone" in data:
            user["phone"] = data["phone"].strip()
        if "role_id" in data:
            if data["role_id"] != user.get("role_id"):
                must_revoke_sessions = True
            user["role_id"] = data["role_id"]
        if "department" in data:
            user["department"] = data["department"]
        if "employee_id" in data:
            user["employee_id"] = data["employee_id"]
        if "is_active" in data:
            if user.get("role_id") == "super_admin" and not data["is_active"]:
                active_supers = [u for u in users if u.get("role_id") == "super_admin" and u.get("is_active", True)]
                if len(active_supers) <= 1:
                    return Response({"success": False, "error": "Last active Super Admin account cannot be deactivated."}, status=status.HTTP_400_BAD_REQUEST)
            if user["username"] == "admin" and not data["is_active"]:
                return Response({"success": False, "error": "Primary Super Admin account cannot be deactivated."}, status=status.HTTP_400_BAD_REQUEST)
            if not bool(data["is_active"]):
                must_revoke_sessions = True
            user["is_active"] = bool(data["is_active"])
        if "password" in data and str(data["password"]).strip():
            user["password_hash"] = hash_password(str(data["password"]).strip())
            must_revoke_sessions = True
            log_audit_event(uid, uname, urole, "RESET_PASSWORD", "UserManagement", record_id=user_id)

        _write_json(users_file, users)
        if must_revoke_sessions:
            revoke_user_sessions(user_id)

        log_audit_event(uid, uname, urole, "UPDATE_USER", "UserManagement", record_id=user_id)
        safe_user = {k: v for k, v in user.items() if k != "password_hash"}
        return Response({"success": True, "user": safe_user})

    def delete(self, request, user_id):
        users_file = _users_file()
        users = _read_json(users_file, [])
        user = next((u for u in users if u["id"] == user_id), None)
        if not user:
            return Response({"success": False, "error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if user.get("role_id") == "super_admin":
            if not getattr(request.user, "is_super_admin", False):
                return Response({"success": False, "error": "Only Super Admin can delete a Super Admin user."}, status=status.HTTP_403_FORBIDDEN)
            active_supers = [u for u in users if u.get("role_id") == "super_admin" and u.get("is_active", True)]
            if len(active_supers) <= 1:
                return Response({"success": False, "error": "Cannot delete the last active Super Admin account."}, status=status.HTTP_400_BAD_REQUEST)

        if user["username"] == "admin":
            return Response({"success": False, "error": "Primary Super Admin account cannot be deleted."}, status=status.HTTP_400_BAD_REQUEST)

        users = [u for u in users if u["id"] != user_id]
        _write_json(users_file, users)
        revoke_user_sessions(user_id)
        uid, uname, urole = _actor(request)
        log_audit_event(uid, uname, urole, "DELETE_USER", "UserManagement", record_id=user_id)
        return Response({"success": True, "message": "User deleted successfully."})


class DemoRequestsView(APIView):
    """
    POST /api/demo-requests/ -> Public enquiry submission from marketing website
    GET /api/demo-requests/  -> Admin list of enquiries
    """
    def post(self, request):
        data = request.data
        enquiry_id = data.get("enquiry_id") or f"ENQ-{uuid.uuid4().hex[:6].upper()}"
        enquiry = {
            "id": enquiry_id,
            "enquiry_id": enquiry_id,
            "hospital_name": data.get("hospital_name", "").strip(),
            "contact_person": data.get("contact_person", "").strip(),
            "email": data.get("email", "").strip(),
            "phone": data.get("phone", "").strip(),
            "hospital_type": data.get("hospital_type", "General Hospital"),
            "bed_count": data.get("bed_count", "50-100 Beds"),
            "preferred_date": data.get("preferred_date", ""),
            "message": data.get("message", ""),
            "status": "Pending",  # Pending | Approved | Rejected
            "created_at": datetime.now().isoformat(),
            "approved_at": None,
            "access_expiry": None,
            "internal_notes": ""
        }

        requests_file = _demo_requests_file()
        requests = _read_json(requests_file, [])
        requests.insert(0, enquiry)
        _write_json(requests_file, requests)

        log_audit_event("public", enquiry["contact_person"], "demo_lead", "SUBMIT_DEMO_REQUEST", "Marketing", record_id=enquiry_id)
        return Response({
            "success": True,
            "enquiry_id": enquiry_id,
            "message": "Thank you for your interest in Mixu. Your demo request has been received. Our team will review your request and contact you."
        }, status=status.HTTP_201_CREATED)

    def get(self, request):
        requests = _read_json(_demo_requests_file(), [])
        return Response({"success": True, "requests": requests})


class DemoRequestActionView(APIView):
    """
    POST /api/demo-requests/<enquiry_id>/approve/
    POST /api/demo-requests/<enquiry_id>/reject/
    Admin approves request, sets access duration, and provisions isolated demo user.
    """
    def post(self, request, enquiry_id, action):
        requests_file = _demo_requests_file()
        requests = _read_json(requests_file, [])
        req = next((r for r in requests if r["id"] == enquiry_id or r.get("enquiry_id") == enquiry_id), None)
        if not req:
            return Response({"success": False, "error": "Enquiry not found."}, status=status.HTTP_404_NOT_FOUND)

        duration_days = int(request.data.get("duration_days", 14))
        notes = request.data.get("internal_notes", "")
        uid, uname, urole = _actor(request)

        if action == "approve":
            req["status"] = "Approved"
            req["approved_at"] = datetime.now(IST).isoformat()
            req["access_expiry"] = (datetime.now(IST) + timedelta(days=duration_days)).isoformat()
            req["internal_notes"] = notes

            # Provision dedicated demo user in users.json
            users_file = _users_file()
            users = _read_json(users_file, [])
            demo_username = f"demo_{req['id'].lower().replace('-', '_')}"
            demo_password = f"MixuDemo@{uuid.uuid4().hex[:4].upper()}"

            demo_user = {
                "id": f"USR-DEMO-{req['id']}",
                "username": demo_username,
                "full_name": f"{req['contact_person']} ({req['hospital_name']})",
                "email": req["email"],
                "phone": req["phone"],
                "role_id": "doctor",  # Default clinical demo role
                "password_hash": hash_password(demo_password),
                "is_active": True,
                "department": "Institutional Demonstration",
                "employee_id": req["id"],
                "created_at": datetime.now(IST).isoformat(),
                "expires_at": req["access_expiry"],
                "is_demo_account": True
            }
            users.append(demo_user)
            _write_json(users_file, users)
            req["provisioned_user"] = demo_username

            _write_json(requests_file, requests)
            log_audit_event(uid, uname, urole, "APPROVE_DEMO_REQUEST", "Marketing", record_id=enquiry_id)

            return Response({
                "success": True,
                "message": f"Demo request approved. Dedicated sandbox user '{demo_username}' provisioned with {duration_days} days access.",
                "demo_credentials": {
                    "username": demo_username,
                    "temporary_password": demo_password,
                    "expires_at": req["access_expiry"]
                }
            })

        elif action == "reject":
            req["status"] = "Rejected"
            req["internal_notes"] = notes
            _write_json(requests_file, requests)
            log_audit_event(uid, uname, urole, "REJECT_DEMO_REQUEST", "Marketing", record_id=enquiry_id)
            return Response({"success": True, "message": "Demo request marked as rejected."})

        return Response({"success": False, "error": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)


class AuditLogsListView(APIView):
    """
    GET /api/audit-logs/
    Returns immutable security audit events for administrator compliance review.
    """
    def get(self, request):
        logs = _read_json(_audit_logs_file(), [])
        search = (request.query_params.get("search") or "").strip().lower()
        module_filter = (request.query_params.get("module") or "").strip().lower()
        if search:
            logs = [
                l for l in logs
                if search in str(l.get("username", "")).lower()
                or search in str(l.get("action", "")).lower()
                or search in str(l.get("module", "")).lower()
                or search in str(l.get("details", "")).lower()
                or search in str(l.get("record_id", "")).lower()
            ]
        if module_filter and module_filter != "all":
            logs = [l for l in logs if str(l.get("module", "")).lower() == module_filter]
        return Response({"success": True, "logs": logs[:500]})


class InitialSetupStatusView(APIView):
    """
    GET /api/auth/setup-status/
    Returns whether a fresh installation requires first-time administrator creation.
    """
    def get(self, request):
        users = _read_json(_users_file(), [])
        return Response({
            "success": True,
            "needs_setup": len(users) == 0,
            "user_count": len(users),
        })


class InitialSetupCreateView(APIView):
    """
    POST /api/auth/initial-setup/
    Creates the first Super Admin account on a fresh installation using PBKDF2 hashing.
    Blocked with 403 once any user exists.
    """
    def post(self, request):
        users_file = _users_file()
        users = _read_json(users_file, [])
        if len(users) > 0:
            return Response(
                {"success": False, "error": "Initial administrator setup is already completed."},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        username = (data.get("username") or "").strip().lower()
        password = data.get("password") or ""
        full_name = (data.get("full_name") or "Hospital Administrator").strip()
        email = (data.get("email") or "").strip()

        if not username or len(username) < 3:
            return Response({"success": False, "error": "Username must be at least 3 characters."}, status=status.HTTP_400_BAD_REQUEST)
        if not password or len(password) < 6:
            return Response({"success": False, "error": "Password must be at least 6 characters."}, status=status.HTTP_400_BAD_REQUEST)

        new_admin = {
            "id": "USR-000001",
            "username": username,
            "full_name": full_name,
            "email": email,
            "phone": "",
            "role_id": "super_admin",
            "department": "Administration",
            "is_active": True,
            "password_hash": hash_password(password),
            "created_at": datetime.now(IST).isoformat(),
            "last_login": None,
        }
        _write_json(users_file, [new_admin])
        ensure_default_roles_and_users()
        log_audit_event(new_admin["id"], username, "super_admin", "INITIAL_ADMIN_SETUP", "Auth", record_id=new_admin["id"])

        safe_user = {k: v for k, v in new_admin.items() if k != "password_hash"}
        return Response({"success": True, "user": safe_user}, status=status.HTTP_201_CREATED)
