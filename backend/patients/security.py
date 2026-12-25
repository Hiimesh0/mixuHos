"""
Stateful Session Token Authentication & Granular Role-Based Access Control (RBAC)
for Mixu Hospital Management System.

Enforces deny-by-default authentication and page/operation-level permissions
across all Django REST Framework endpoints.
"""

import json
import os
import tempfile
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from zoneinfo import ZoneInfo

from rest_framework import permissions
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from .file_lock import InterProcessFileLock

IST = ZoneInfo("Asia/Kolkata")
BASE_DIR = Path(__file__).resolve().parent.parent


def _get_data_dir() -> Path:
    if os.environ.get("MIXU_DATA_DIR"):
        return Path(os.environ["MIXU_DATA_DIR"])
    return BASE_DIR / "data"


def _read_json_list(path: Path) -> List[Dict[str, Any]]:
    if not path.exists():
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _write_json_list(path: Path, rows: List[Dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    lock = InterProcessFileLock(str(path) + ".lock")
    with lock:
        tf_name = None
        try:
            with tempfile.NamedTemporaryFile(
                "w", dir=str(path.parent), delete=False, encoding="utf-8"
            ) as tf:
                json.dump(rows, tf, indent=2, ensure_ascii=False)
                tf_name = tf.name
            os.replace(tf_name, str(path))
        except Exception:
            if tf_name and os.path.exists(tf_name):
                try:
                    os.remove(tf_name)
                except OSError:
                    pass
            raise


def create_session(user: Dict[str, Any], ttl_hours: int = 24) -> str:
    """Persist a new session token inside MIXU_DATA_DIR/sessions.json."""
    sessions_file = _get_data_dir() / "sessions.json"
    now = datetime.now(IST)
    token = f"MXU-{uuid.uuid4().hex}"
    sessions = _read_json_list(sessions_file)

    # Prune expired or revoked records beyond recent 200 entries
    kept: List[Dict[str, Any]] = []
    for s in sessions:
        if s.get("revoked"):
            continue
        exp = s.get("expires_at")
        if exp:
            try:
                if datetime.fromisoformat(exp) <= now:
                    continue
            except Exception:
                pass
        kept.append(s)

    kept.insert(
        0,
        {
            "token": token,
            "user_id": user.get("id"),
            "username": user.get("username"),
            "role_id": user.get("role_id"),
            "created_at": now.isoformat(),
            "expires_at": (now + timedelta(hours=ttl_hours)).isoformat(),
            "revoked": False,
        },
    )
    _write_json_list(sessions_file, kept[:500])
    return token


def revoke_token(token: str) -> None:
    if not token:
        return
    sessions_file = _get_data_dir() / "sessions.json"
    sessions = _read_json_list(sessions_file)
    changed = False
    for s in sessions:
        if s.get("token") == token and not s.get("revoked"):
            s["revoked"] = True
            changed = True
    if changed:
        _write_json_list(sessions_file, sessions)


def revoke_user_sessions(user_id: str) -> None:
    if not user_id:
        return
    sessions_file = _get_data_dir() / "sessions.json"
    sessions = _read_json_list(sessions_file)
    changed = False
    for s in sessions:
        if s.get("user_id") == user_id and not s.get("revoked"):
            s["revoked"] = True
            changed = True
    if changed:
        _write_json_list(sessions_file, sessions)


class MixuAuthenticatedUser:
    """Lightweight authenticated principal bound to DRF request.user."""

    def __init__(
        self,
        user: Dict[str, Any],
        role: Optional[Dict[str, Any]],
        permissions_matrix: Dict[str, Any],
    ):
        self.user_dict = user
        self.role_dict = role
        self.permissions = permissions_matrix or {}
        self.id = str(user.get("id") or "")
        self.username = str(user.get("username") or "")
        self.full_name = str(user.get("full_name") or self.username)
        self.role_id = str(user.get("role_id") or "")
        self.is_authenticated = True
        self.is_anonymous = False
        self.is_active = bool(user.get("is_active", True))
        self.is_super_admin = self.role_id == "super_admin"

    def has_perm(self, page_id: str, op: str = "view") -> bool:
        if self.is_super_admin:
            return True
        if not self.is_active:
            return False
        page_perms = self.permissions.get(page_id)
        if not isinstance(page_perms, dict):
            return False
        if not page_perms.get("access", False):
            return False
        return bool(page_perms.get(op, False))


class MixuTokenAuthentication(BaseAuthentication):
    """
    Validates Authorization: Bearer MXU-... tokens (or ?token= for GET PDF/export)
    against sessions.json, users.json, and roles.json.
    """

    def authenticate(self, request) -> Optional[Tuple[MixuAuthenticatedUser, str]]:
        auth_header = request.META.get("HTTP_AUTHORIZATION", "")
        token = ""
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()
        elif request.method == "GET":
            token = (request.query_params.get("token") or "").strip()

        if not token:
            return None

        data_dir = _get_data_dir()
        sessions = _read_json_list(data_dir / "sessions.json")
        session = next((s for s in sessions if s.get("token") == token), None)
        if not session or session.get("revoked"):
            raise AuthenticationFailed("Invalid or revoked session token.")

        exp = session.get("expires_at")
        if exp:
            try:
                if datetime.fromisoformat(exp) <= datetime.now(IST):
                    raise AuthenticationFailed("Session expired. Please sign in again.")
            except ValueError:
                pass

        users = _read_json_list(data_dir / "users.json")
        user = next((u for u in users if u.get("id") == session.get("user_id")), None)
        if not user or not user.get("is_active", True):
            raise AuthenticationFailed("User account is inactive or no longer exists.")

        roles = _read_json_list(data_dir / "roles.json")
        role = next((r for r in roles if r.get("id") == user.get("role_id")), None)
        if not role or not role.get("is_active", True):
            raise AuthenticationFailed("Assigned role is inactive or missing.")

        principal = MixuAuthenticatedUser(
            user=user,
            role=role,
            permissions_matrix=role.get("permissions", {}),
        )
        return (principal, token)

    def authenticate_header(self, request) -> str:
        return "Bearer"


PUBLIC_ENDPOINTS = {
    "HealthCheckView",
    "InitialSetupStatusView",
    "InitialSetupCreateView",
    "AuthLoginView",
}

METHOD_TO_OP = {
    "GET": "view",
    "HEAD": "view",
    "OPTIONS": "view",
    "POST": "create",
    "PUT": "edit",
    "PATCH": "edit",
    "DELETE": "delete",
}

# Mapping: ViewClassName -> { "GET": [page_ids] or "__ANY_AUTH__", "WRITE": [page_ids] }
# Deny-by-default: any unmapped view is denied unless user is super_admin.
VIEW_ACCESS_RULES: Dict[str, Dict[str, Any]] = {
    # Auth / Config
    "AuthMeView": {"ALL": "__ANY_AUTH__"},
    "AuthLogoutView": {"ALL": "__ANY_AUTH__"},
    "HospitalConfigView": {"GET": "__ANY_AUTH__", "WRITE": ["roles_permissions"]},
    "ChargeMasterView": {"GET": "__ANY_AUTH__", "WRITE": ["opd_charges_master", "operation_charges"]},

    # Patients & Reports
    "PatientListCreateView": {
        "GET": [
            "hospital_dashboard", "patient_registration", "all_patient_history", "patient_registration_list",
            "patient_history", "patient_past_info", "indoor_register", "billing", "inpatient_bill",
            "deposit_entry", "inpatient_receipt", "part_payment", "bill_preview",
            "echo_report", "dr_visit_procedure", "investigation_ordered", "discharge_card",
            "medical_certificate", "death_certificate", "mlc_certificate",
            "doctor_dashboard", "nursing_station", "appointments", "lab_queue", "pharmacy_dispensing",
        ],
        "WRITE": ["patient_registration"],
    },
    "PatientDetailView": {
        "GET": [
            "hospital_dashboard", "patient_registration", "all_patient_history", "patient_registration_list",
            "patient_history", "patient_past_info", "indoor_register", "billing", "inpatient_bill",
            "deposit_entry", "inpatient_receipt", "part_payment", "bill_preview",
            "echo_report", "dr_visit_procedure", "investigation_ordered", "discharge_card",
            "medical_certificate", "death_certificate", "mlc_certificate",
            "doctor_dashboard", "nursing_station", "appointments", "lab_queue", "pharmacy_dispensing",
        ],
        "WRITE": ["patient_registration"],
    },
    "PatientReportsSummaryView": {
        "GET": [
            "patient_registration", "all_patient_history", "patient_history",
            "patient_past_info", "doctor_dashboard", "echo_report", "investigation_ordered",
        ],
    },
    "PatientReportsView": {
        "GET": [
            "patient_registration", "all_patient_history", "patient_history",
            "patient_past_info", "doctor_dashboard", "echo_report", "investigation_ordered",
        ],
    },
    "PatientStickerPdfView": {
        "GET": ("print", ["patient_registration", "all_patient_history", "patient_registration_list"]),
    },
    "PatientBillView": {
        "GET": ["billing", "bill_preview", "part_payment", "patient_registration", "accounts", "inpatient_bill"],
        "WRITE": ["billing", "part_payment", "patient_registration"],
    },
    "BillsListView": {
        "GET": ["billing", "bill_preview", "part_payment", "accounts", "inpatient_bill", "patient_past_info"],
        "WRITE": ["billing", "part_payment", "inpatient_bill"],
    },
    "PatientBillPdfView": {
        "GET": ("print", ["billing", "bill_preview", "patient_registration", "inpatient_bill"]),
    },
    "PatientVisitsView": {
        "GET": ["patient_history", "patient_past_info", "doctor_dashboard", "nursing_station", "pharmacy_dispensing"],
        "WRITE": ["patient_history", "doctor_dashboard", "nursing_station"],
    },

    # Echo Reports
    "EchoReportListCreateView": {
        "GET": ["echo_report", "patient_past_info", "doctor_dashboard", "all_patient_history", "dashboard"],
        "WRITE": ["echo_report"],
    },
    "EchoReportDetailView": {
        "GET": ["echo_report", "patient_past_info", "doctor_dashboard", "all_patient_history"],
        "WRITE": ["echo_report"],
    },
    "EchoReportFinalizeView": {"WRITE": ["echo_report"]},

    # Doctors, Medicines, Templates (shared GET for dropdowns, strict write)
    "DoctorListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["doctor_master"]},
    "DoctorDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["doctor_master"]},
    "MedicineListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["medicine_master", "pharmacy_dispensing"]},
    "MedicineDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["medicine_master", "pharmacy_dispensing"]},
    "ReportTemplateListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["report_template"]},
    "ReportTemplateDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["report_template"]},

    # Master Repositories (shared GET for hospital dropdowns, strict write)
    "DepartmentListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["department_master"]},
    "DepartmentDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["department_master"]},
    "RoomTypeListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["room_type_master", "room_charges"]},
    "RoomTypeDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["room_type_master", "room_charges"]},
    "BedListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["bed_master", "room_status"]},
    "BedDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["bed_master", "room_status"]},
    "BedAllocateView": {"WRITE": ["indoor_register", "room_status", "bed_master"]},
    "BedReleaseView": {"WRITE": ["indoor_register", "discharge_card", "room_status", "bed_master"]},
    "OperationGroupListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["operation_group_master", "operation_charges"]},
    "OperationGroupDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["operation_group_master", "operation_charges"]},
    "InsuranceCompanyListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["insurance_company_master"]},
    "InsuranceCompanyDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["insurance_company_master"]},
    "VisitingTypeListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["visiting_type_master"]},
    "VisitingTypeDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["visiting_type_master"]},
    "ShortFormListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["short_form_master"]},
    "ShortFormDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["short_form_master"]},
    "AdviceListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["advice_master"]},
    "AdviceDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["advice_master"]},
    "ContactListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["contact_list", "intercomm_display"]},
    "ContactDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["contact_list", "intercomm_display"]},
    "PrescriptionTemplateListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["standard_prescription_master"]},
    "PrescriptionTemplateDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["standard_prescription_master"]},
    "OPDChargeListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["opd_charges_master"]},
    "OPDChargeDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["opd_charges_master"]},
    "OPDProfileListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["opd_charges_profile"]},
    "OPDProfileDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["opd_charges_profile"]},
    "VisitProcedureHeaderListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["visit_procedure_header_master"]},
    "VisitProcedureHeaderDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["visit_procedure_header_master"]},

    # Clinical & IPD
    "AdmissionListCreateView": {
        "GET": ["indoor_register", "indoor_summary", "indoor_option", "room_status", "inpatient_bill", "discharge_card", "nursing_station", "patient_past_info", "doctor_dashboard"],
        "WRITE": ["indoor_register", "indoor_option", "discharge_card"],
    },
    "AdmissionDetailView": {
        "GET": ["indoor_register", "indoor_summary", "indoor_option", "room_status", "inpatient_bill", "discharge_card", "nursing_station", "patient_past_info"],
        "WRITE": ["indoor_register", "indoor_option", "discharge_card", "nursing_station"],
    },
    "AdmissionTransferBedView": {"WRITE": ["indoor_register", "indoor_option", "room_status", "nursing_station"]},
    "AdmissionRunningBillView": {"GET": ["indoor_register", "inpatient_bill", "discharge_card", "accounts", "billing"]},
    "DischargeListCreateView": {
        "GET": ["discharge_card", "indoor_register", "patient_past_info", "inpatient_bill"],
        "WRITE": ["discharge_card"],
    },
    "DischargeDetailView": {
        "GET": ["discharge_card", "indoor_register", "patient_past_info"],
        "WRITE": ["discharge_card"],
    },
    "DepositListCreateView": {
        "GET": ["deposit_entry", "inpatient_receipt", "inpatient_bill", "accounts", "patient_past_info"],
        "WRITE": ["deposit_entry", "inpatient_receipt", "inpatient_bill"],
    },
    "DepositDetailView": {
        "GET": ["deposit_entry", "inpatient_receipt", "inpatient_bill", "accounts"],
        "WRITE": ["deposit_entry", "inpatient_receipt"],
    },
    "DrVisitProcedureListCreateView": {
        "GET": ["dr_visit_procedure", "patient_past_info", "indoor_summary", "inpatient_bill", "doctor_dashboard"],
        "WRITE": ["dr_visit_procedure"],
    },
    "DrVisitProcedureDetailView": {
        "GET": ["dr_visit_procedure", "patient_past_info", "indoor_summary"],
        "WRITE": ["dr_visit_procedure"],
    },
    "OtEntryListCreateView": {
        "GET": ["ot_entry", "patient_past_info", "inpatient_bill", "doctor_dashboard"],
        "WRITE": ["ot_entry"],
    },
    "OtEntryDetailView": {
        "GET": ["ot_entry", "patient_past_info"],
        "WRITE": ["ot_entry"],
    },
    "OtEntryActionView": {
        "WRITE": ["ot_entry"],
    },
    "LabTestListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["lab_queue", "investigation_ordered"]},
    "LabTestDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["lab_queue", "investigation_ordered"]},
    "InvestigationListCreateView": {
        "GET": ["investigation_ordered", "lab_queue", "patient_past_info", "doctor_dashboard", "all_patient_history"],
        "WRITE": ["investigation_ordered", "lab_queue", "doctor_dashboard"],
    },
    "InvestigationDetailView": {
        "GET": ["investigation_ordered", "lab_queue", "patient_past_info", "doctor_dashboard"],
        "WRITE": ["investigation_ordered", "lab_queue"],
    },
    "InvestigationActionView": {
        "WRITE": ["lab_queue", "doctor_dashboard", "investigation_ordered"],
    },
    "CertificateListCreateView": {
        "GET": ["medical_certificate", "death_certificate", "mlc_certificate", "certificate_template", "patient_past_info", "all_patient_history"],
        "WRITE": ["medical_certificate", "death_certificate", "mlc_certificate", "certificate_template"],
    },
    "CertificateDetailView": {
        "GET": ["medical_certificate", "death_certificate", "mlc_certificate", "certificate_template", "patient_past_info"],
        "WRITE": ["medical_certificate", "death_certificate", "mlc_certificate", "certificate_template"],
    },

    # New Enterprise Workflow Endpoints
    "AppointmentListCreateView": {
        "GET": ["appointments", "patient_registration", "doctor_dashboard", "hospital_dashboard"],
        "WRITE": ["appointments", "patient_registration", "doctor_dashboard"],
    },
    "AppointmentDetailView": {
        "GET": ["appointments", "patient_registration", "doctor_dashboard"],
        "WRITE": ["appointments", "doctor_dashboard", "patient_registration"],
    },
    "PharmacyDispenseListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "patient_past_info", "billing", "hospital_dashboard"],
        "WRITE": ["pharmacy_dispensing"],
    },
    "PharmacyDispenseReturnView": {"WRITE": ["pharmacy_dispensing", "medicine_master"]},
    "SupplierListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["pharmacy_dispensing", "medicine_master"]},
    "SupplierDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["pharmacy_dispensing", "medicine_master"]},
    "PurchaseOrderListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "accounts", "hospital_dashboard"],
        "WRITE": ["pharmacy_dispensing", "medicine_master"],
    },
    "PurchaseOrderDetailView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "accounts"],
        "WRITE": ["pharmacy_dispensing", "medicine_master"],
    },
    "GoodsReceiptListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "accounts", "hospital_dashboard"],
        "WRITE": ["pharmacy_dispensing", "medicine_master"],
    },
    "GoodsReceiptReturnView": {"WRITE": ["pharmacy_dispensing", "medicine_master"]},
    "MedicineBatchListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "hospital_dashboard"],
        "WRITE": ["pharmacy_dispensing", "medicine_master"],
    },
    "MedicineBatchAdjustView": {"WRITE": ["pharmacy_dispensing", "medicine_master"]},
    "StockLedgerListView": {"GET": ["pharmacy_dispensing", "medicine_master", "accounts", "audit_logs"]},
    "InventoryAlertsView": {"GET": ["pharmacy_dispensing", "medicine_master", "hospital_dashboard"]},
    "PrescriptionOrderListCreateView": {
        "GET": ["doctor_dashboard", "patient_history", "pharmacy_dispensing", "nursing_station", "patient_past_info", "billing", "inpatient_bill"],
        "WRITE": ["doctor_dashboard", "patient_history"],
    },
    "PrescriptionOrderDetailView": {
        "GET": ["doctor_dashboard", "patient_history", "pharmacy_dispensing", "nursing_station", "patient_past_info"],
        "WRITE": ["doctor_dashboard", "patient_history", "pharmacy_dispensing"],
    },
    "PrescriptionOrderActionView": {
        "WRITE": ["doctor_dashboard", "patient_history", "pharmacy_dispensing"],
    },
    "NursingTaskListCreateView": {
        "GET": ["nursing_station", "indoor_summary", "room_status", "doctor_dashboard"],
        "WRITE": ["nursing_station"],
    },
    "NursingTaskDetailView": {
        "GET": ["nursing_station", "indoor_summary", "room_status", "doctor_dashboard"],
        "WRITE": ["nursing_station"],
    },

    # Accounts & Reporting
    "AccountsSummaryView": {"GET": ["accounts", "hospital_dashboard", "dashboard", "finance_operations"]},
    "AccountsTransactionsView": {"GET": ["accounts", "hospital_dashboard", "finance_operations"]},
    "AccountsExportView": {"GET": ("export", ["accounts"])},

    # P2 Finance Operations & System Health
    "RefundRequestListCreateView": {
        "GET": ["finance_operations", "accounts", "billing"],
        "WRITE": ["finance_operations", "billing"],
    },
    "RefundRequestActionView": {
        "WRITE": ("approve", ["finance_operations", "accounts"]),
    },
    "ExpenseListCreateView": {
        "GET": ["finance_operations", "accounts", "hospital_dashboard"],
        "WRITE": ["finance_operations", "accounts"],
    },
    "ExpenseDetailView": {
        "GET": ["finance_operations", "accounts"],
        "WRITE": ["finance_operations", "accounts"],
    },
    "CashierClosingListCreateView": {
        "GET": ["finance_operations", "accounts", "billing"],
        "WRITE": ["finance_operations", "billing", "accounts"],
    },
    "CashierClosingDetailView": {
        "GET": ["finance_operations", "accounts"],
        "WRITE": ["finance_operations", "accounts"],
    },
    "TPAClaimListCreateView": {
        "GET": ["finance_operations", "accounts", "inpatient_bill", "insurance_company_master"],
        "WRITE": ["finance_operations", "inpatient_bill", "accounts"],
    },
    "TPAClaimDetailView": {
        "GET": ["finance_operations", "accounts", "inpatient_bill"],
        "WRITE": ["finance_operations", "inpatient_bill", "accounts"],
    },
    "TPAClaimActionView": {
        "WRITE": ["finance_operations", "inpatient_bill", "accounts"],
    },
    "SystemHealthBackupView": {
        "GET": ["system_health", "hospital_dashboard"],
    },

    # P3 Enterprise Modules (Multi-Branch, Blood Bank, HL7 FHIR R4)
    "BranchListCreateView": {"GET": "__ANY_AUTH__", "WRITE": ["enterprise_p3"]},
    "BranchDetailView": {"GET": "__ANY_AUTH__", "WRITE": ["enterprise_p3"]},
    "BloodBankListCreateView": {
        "GET": ["enterprise_p3", "doctor_dashboard", "nursing_station", "ot_entry"],
        "WRITE": ["enterprise_p3", "lab_queue"],
    },
    "BloodBankDetailView": {
        "GET": ["enterprise_p3", "doctor_dashboard", "nursing_station"],
        "WRITE": ["enterprise_p3", "lab_queue"],
    },
    "BloodBankActionView": {
        "WRITE": ["enterprise_p3", "lab_queue", "nursing_station"],
    },
    "FhirPatientBundleView": {
        "GET": ["enterprise_p3", "doctor_dashboard", "patient_history", "patient_past_info"],
    },
    "EmergencyVisitListCreateView": {
        "GET": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "patient_registration", "enterprise_p3"],
        "WRITE": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "patient_registration", "enterprise_p3"],
    },
    "EmergencyVisitDetailView": {
        "GET": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "enterprise_p3"],
        "WRITE": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "enterprise_p3"],
    },
    "EmergencyVisitActionView": {
        "WRITE": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "indoor_register", "enterprise_p3"],
    },
    "RadiologyOrderListCreateView": {
        "GET": ["lab_queue", "investigation_ordered", "doctor_dashboard", "patient_past_info", "enterprise_p3"],
        "WRITE": ["lab_queue", "investigation_ordered", "doctor_dashboard", "enterprise_p3"],
    },
    "RadiologyOrderDetailView": {
        "GET": ["lab_queue", "investigation_ordered", "doctor_dashboard", "patient_past_info", "enterprise_p3"],
        "WRITE": ["lab_queue", "investigation_ordered", "doctor_dashboard", "enterprise_p3"],
    },
    "MedicalRecordsSummaryView": {
        "GET": ["all_patient_history", "patient_past_info", "doctor_dashboard", "patient_history", "enterprise_p3"],
    },
    "SubStoreListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "nursing_station", "enterprise_p3"],
        "WRITE": ["pharmacy_dispensing", "medicine_master", "enterprise_p3"],
    },
    "StockTransferListCreateView": {
        "GET": ["pharmacy_dispensing", "medicine_master", "nursing_station", "enterprise_p3"],
        "WRITE": ["pharmacy_dispensing", "medicine_master", "nursing_station", "enterprise_p3"],
    },
    "StockTransferActionView": {
        "WRITE": ["pharmacy_dispensing", "medicine_master", "nursing_station", "enterprise_p3"],
    },
    "DutyRosterListCreateView": {
        "GET": "__ANY_AUTH__",
        "WRITE": ["hospital_dashboard", "doctor_master", "user_management", "enterprise_p3"],
    },
    "DutyRosterDetailView": {
        "GET": "__ANY_AUTH__",
        "WRITE": ["hospital_dashboard", "doctor_master", "user_management", "enterprise_p3"],
    },
    "DutyRosterAttendanceView": {
        "WRITE": ["hospital_dashboard", "doctor_master", "user_management", "enterprise_p3", "nursing_station"],
    },
    "AlertCenterView": {
        "GET": "__ANY_AUTH__",
        "WRITE": ["hospital_dashboard", "doctor_dashboard", "nursing_station", "enterprise_p3"],
    },
    "NotificationReadView": {
        "WRITE": "__ANY_AUTH__",
    },

    # Administration & RBAC
    "RolesListView": {"GET": ["roles_permissions", "user_management"], "WRITE": ["roles_permissions"]},
    "RoleDetailView": {"GET": ["roles_permissions", "user_management"], "WRITE": ["roles_permissions"]},
    "UsersListView": {"GET": ["user_management", "hospital_dashboard"], "WRITE": ["user_management"]},
    "UserDetailView": {"GET": ["user_management"], "WRITE": ["user_management"]},
    "DemoRequestsView": {"GET": ["demo_requests"]},
    "DemoRequestActionView": {"WRITE": ["demo_requests"]},
    "AuditLogsListView": {"GET": ["audit_logs", "roles_permissions", "user_management", "hospital_dashboard"]},
}


class MixuDefaultPermission(permissions.BasePermission):
    """
    Deny-by-default DRF permission class validating stateful session identity
    and page-level + operation-level permissions.
    """

    def has_permission(self, request, view) -> bool:
        view_name = view.__class__.__name__

        if view_name in PUBLIC_ENDPOINTS:
            return True

        # Marketing website Book-a-Demo enquiry submission is public on POST only
        if view_name == "DemoRequestsView" and request.method == "POST":
            return True

        user = getattr(request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return False

        if getattr(user, "is_super_admin", False):
            return True

        rule = VIEW_ACCESS_RULES.get(view_name)
        if not rule:
            return False

        if rule.get("ALL") == "__ANY_AUTH__":
            return True

        method = request.method.upper()
        op = METHOD_TO_OP.get(method, "view")
        spec = rule.get("GET") if method in ("GET", "HEAD", "OPTIONS") else rule.get("WRITE")

        if spec is None:
            return False
        if spec == "__ANY_AUTH__":
            return True

        if isinstance(spec, tuple):
            op, page_ids = spec
        else:
            page_ids = spec

        return any(user.has_perm(pid, op) for pid in page_ids)
