import os
"""
Domain Repositories for Mixu Infosystem Hospital Management / EMR.
Provides database-ready domain data access logic adhering to the Repository Pattern.
All persistent storage operations are serialized and locked with InterProcessFileLock.
Entities use typed attributes, ISO 8601 timestamps, stable IDs, and relational validations.
"""

from pathlib import Path
from datetime import datetime
from typing import List, Dict, Any, Optional

from .base_repository import (
    BaseJSONRepository,
    RepositoryError,
    RecordNotFoundError,
    ValidationError,
    now_ist_iso,
    IST,
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ["MIXU_DATA_DIR"]) if os.environ.get("MIXU_DATA_DIR") else BASE_DIR / "data"

# ==============================================================================
# 1. Master Repositories
# ==============================================================================

class DepartmentRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "departments.json"):
        seed = [
            {"id": "DEP-000001", "code": "MED", "name": "General Medicine", "head_doctor": "Dr. Nilesh Mahale", "extension": "101", "is_active": True},
            {"id": "DEP-000002", "code": "SURG", "name": "General Surgery", "head_doctor": "Dr. Snehal Mahale", "extension": "102", "is_active": True},
            {"id": "DEP-000003", "code": "CARDIO", "name": "Cardiology", "head_doctor": "Dr. Nilesh Mahale", "extension": "103", "is_active": True},
            {"id": "DEP-000004", "code": "ORTHO", "name": "Orthopedics", "head_doctor": "Dr. Snehal Mahale", "extension": "104", "is_active": True},
            {"id": "DEP-000005", "code": "ICU", "name": "Intensive Care Unit (ICU)", "head_doctor": "Dr. Nilesh Mahale", "extension": "105", "is_active": True},
            {"id": "DEP-000006", "code": "RADIO", "name": "Radiology & Imaging", "head_doctor": "Dr. Nilesh Mahale", "extension": "106", "is_active": True},
            {"id": "DEP-000007", "code": "PATH", "name": "Pathology & Laboratory", "head_doctor": "Dr. Nilesh Mahale", "extension": "107", "is_active": True},
        ]
        super().__init__(file_path, "Department", "DEP", "departments", seed)


class RoomTypeRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "room_types.json"):
        seed = [
            {"id": "RMT-000001", "name": "General Ward", "code": "GEN", "daily_rate": 800.0, "ac_type": "Non-AC", "total_beds": 20, "is_active": True},
            {"id": "RMT-000002", "name": "Semi-Private Room", "code": "SEMI", "daily_rate": 1800.0, "ac_type": "AC", "total_beds": 10, "is_active": True},
            {"id": "RMT-000003", "name": "Private Deluxe", "code": "DELUXE", "daily_rate": 3500.0, "ac_type": "AC Deluxe", "total_beds": 8, "is_active": True},
            {"id": "RMT-000004", "name": "ICU / CCU", "code": "ICU", "daily_rate": 5500.0, "ac_type": "Central AC / Monitor", "total_beds": 6, "is_active": True},
            {"id": "RMT-000005", "name": "Day Care / Recovery", "code": "DAYCARE", "daily_rate": 1200.0, "ac_type": "AC", "total_beds": 4, "is_active": True},
        ]
        super().__init__(file_path, "RoomType", "RMT", "room_types", seed)


class BedRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "beds.json"):
        seed = [
            {"id": "BED-000001", "bed_number": "GEN-01", "ward_name": "General Ward Male", "room_type_id": "RMT-000001", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 800.0, "is_active": True},
            {"id": "BED-000002", "bed_number": "GEN-02", "ward_name": "General Ward Male", "room_type_id": "RMT-000001", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 800.0, "is_active": True},
            {"id": "BED-000003", "bed_number": "GEN-03", "ward_name": "General Ward Female", "room_type_id": "RMT-000001", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 800.0, "is_active": True},
            {"id": "BED-000004", "bed_number": "SEMI-101", "ward_name": "1st Floor East", "room_type_id": "RMT-000002", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 1800.0, "is_active": True},
            {"id": "BED-000005", "bed_number": "SEMI-102", "ward_name": "1st Floor East", "room_type_id": "RMT-000002", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 1800.0, "is_active": True},
            {"id": "BED-000006", "bed_number": "DEL-201", "ward_name": "2nd Floor Deluxe", "room_type_id": "RMT-000003", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 3500.0, "is_active": True},
            {"id": "BED-000007", "bed_number": "ICU-01", "ward_name": "Critical Care Unit", "room_type_id": "RMT-000004", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 5500.0, "is_active": True},
            {"id": "BED-000008", "bed_number": "ICU-02", "ward_name": "Critical Care Unit", "room_type_id": "RMT-000004", "status": "Vacant", "current_admission_id": None, "current_patient_id": None, "daily_rate": 5500.0, "is_active": True},
        ]
        super().__init__(file_path, "Bed", "BED", "beds", seed)

    def allocate_bed(self, bed_number: str, admission_id: str, patient_id: str) -> Optional[Dict[str, Any]]:
        """Mark a bed as occupied by a specific admission and prevent double allocation."""
        with self._lock:
            items = self.get_all(active_only=False)
            clean_no = str(bed_number).strip().lower()
            for b in items:
                if str(b.get("bed_number") or "").strip().lower() == clean_no:
                    if (
                        str(b.get("status") or "").strip().lower() == "occupied"
                        and b.get("current_admission_id") not in (None, "", admission_id)
                    ):
                        raise ValidationError(
                            f"Bed '{bed_number}' is already occupied by admission {b.get('current_admission_id')}."
                        )
                    b["status"] = "Occupied"
                    b["is_occupied"] = True
                    b["current_admission_id"] = admission_id
                    b["current_patient_id"] = patient_id
                    b["updated_at"] = now_ist_iso()
                    self._write_atomically({self.root_key: items, "last_sequence": len(items)})
                    return b
            return None

    def release_bed(self, bed_number: str) -> Optional[Dict[str, Any]]:
        """Mark a bed as vacant upon discharge."""
        with self._lock:
            items = self.get_all(active_only=False)
            clean_no = str(bed_number).strip().lower()
            for b in items:
                if str(b.get("bed_number") or "").strip().lower() == clean_no:
                    b["status"] = "Vacant"
                    b["is_occupied"] = False
                    b["current_admission_id"] = None
                    b["current_patient_id"] = None
                    b["updated_at"] = now_ist_iso()
                    self._write_atomically({self.root_key: items, "last_sequence": len(items)})
                    return b
            return None


class OperationGroupRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "operation_groups.json"):
        seed = [
            {"id": "OPG-000001", "code": "GSURG", "name": "General Surgery", "description": "Laparoscopic and open abdominal procedures", "is_active": True},
            {"id": "OPG-000002", "code": "ORTHO", "name": "Orthopedic Procedures", "description": "Fracture fixation, arthroscopy, joint surgery", "is_active": True},
            {"id": "OPG-000003", "code": "CARDIO", "name": "Cardiovascular Interventions", "description": "Pacemaker, vascular grafts, angiographies", "is_active": True},
            {"id": "OPG-000004", "code": "ENT", "name": "ENT / Otorhinolaryngology", "description": "Septoplasty, tonsillectomy, mastoidectomy", "is_active": True},
            {"id": "OPG-000005", "code": "GYNEC", "name": "Obstetrics & Gynecology", "description": "LSCS, hysterectomy, diagnostic laparoscopy", "is_active": True},
        ]
        super().__init__(file_path, "OperationGroup", "OPG", "operation_groups", seed)


class InsuranceCompanyRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "insurance_companies.json"):
        seed = [
            {"id": "INS-000001", "name": "Star Health and Allied Insurance", "code": "STAR", "tpa_name": "In-house TPA", "phone": "18004252255", "email": "tpa@starhealth.in", "no_ipd_charges": False, "is_active": True},
            {"id": "INS-000002", "name": "HDFC ERGO General Insurance", "code": "HDFCERGO", "tpa_name": "Medi Assist TPA", "phone": "02262346234", "email": "info@hdfcergo.com", "no_ipd_charges": False, "is_active": True},
            {"id": "INS-000003", "name": "ICICI Lombard General Insurance", "code": "ICICI", "tpa_name": "Paramount TPA", "phone": "18002666", "email": "hospital@icicilombard.com", "no_ipd_charges": False, "is_active": True},
            {"id": "INS-000004", "name": "New India Assurance Co Ltd", "code": "NEWINDIA", "tpa_name": "MDIndia Health Insurance TPA", "phone": "18002091415", "email": "corporate@newindia.co.in", "no_ipd_charges": False, "is_active": True},
            {"id": "INS-000005", "name": "Ayushman Bharat / PMJAY Scheme", "code": "PMJAY", "tpa_name": "State Health Agency Gujarat", "phone": "14555", "email": "helpdesk@pmjay.gov.in", "no_ipd_charges": True, "is_active": True},
        ]
        super().__init__(file_path, "InsuranceCompany", "INS", "insurance_companies", seed)


class VisitingTypeRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "visiting_types.json"):
        seed = [
            {"id": "VST-000001", "name": "Routine OPD Consultation", "default_rate": 500.0, "is_active": True},
            {"id": "VST-000002", "name": "Follow-Up Consultation (within 7 days)", "default_rate": 300.0, "is_active": True},
            {"id": "VST-000003", "name": "Emergency / Casualty Consultation", "default_rate": 750.0, "is_active": True},
            {"id": "VST-000004", "name": "Super-Specialist Opinion", "default_rate": 1000.0, "is_active": True},
            {"id": "VST-000005", "name": "Night / On-Call Visit", "default_rate": 1200.0, "is_active": True},
        ]
        super().__init__(file_path, "VisitingType", "VST", "visiting_types", seed)


class ShortFormRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "short_forms.json"):
        seed = [
            {"id": "SHT-000001", "abbreviation": "BP", "full_form": "Blood Pressure (mmHg)", "category": "Vitals", "is_active": True},
            {"id": "SHT-000002", "abbreviation": "PR", "full_form": "Pulse Rate (beats/min)", "category": "Vitals", "is_active": True},
            {"id": "SHT-000003", "abbreviation": "SpO2", "full_form": "Oxygen Saturation (%)", "category": "Vitals", "is_active": True},
            {"id": "SHT-000004", "abbreviation": "RBS", "full_form": "Random Blood Sugar (mg/dL)", "category": "Laboratory", "is_active": True},
            {"id": "SHT-000005", "abbreviation": "ECG", "full_form": "12-Lead Electrocardiogram", "category": "Investigation", "is_active": True},
            {"id": "SHT-000006", "abbreviation": "CXR", "full_form": "Chest X-Ray PA View", "category": "Radiology", "is_active": True},
            {"id": "SHT-000007", "abbreviation": "USG", "full_form": "Ultrasonography Whole Abdomen", "category": "Radiology", "is_active": True},
            {"id": "SHT-000008", "abbreviation": "ECHO", "full_form": "2D Echocardiography with Color Doppler", "category": "Cardiology", "is_active": True},
        ]
        super().__init__(file_path, "ShortForm", "SHT", "short_forms", seed)


class AdviceRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "advices.json"):
        seed = [
            {"id": "ADV-000001", "title": "Hypertension Dietary Advice", "instructions": "Strict salt restriction (< 4g/day). Avoid fried, oily, and processed foods. Regular brisk walking 30 mins daily.", "category": "Diet & Lifestyle", "is_active": True},
            {"id": "ADV-000002", "title": "Diabetic Foot Care", "instructions": "Inspect feet daily. Keep feet clean and moisturized. Do not walk barefoot. Wear comfortable padded footwear.", "category": "Endocrine", "is_active": True},
            {"id": "ADV-000003", "title": "Post-Op Wound Care", "instructions": "Keep incision clean and dry. Avoid lifting heavy weights for 4 weeks. Report fever or purulent discharge immediately.", "category": "Surgical", "is_active": True},
            {"id": "ADV-000004", "title": "Hydration in Fever", "instructions": "Drink plenty of oral fluids (ORS, coconut water, lemon water, boiled water). Take paracetamol as prescribed.", "category": "General", "is_active": True},
        ]
        super().__init__(file_path, "Advice", "ADV", "advices", seed)


class ContactRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "contacts.json"):
        seed = [
            {"id": "CNT-000001", "name": "Dr. Nilesh Mahale", "department": "Cardiology / Medicine", "designation": "Chief Consultant", "intercomm": "101", "mobile": "9825123456", "email": "dr.nilesh@hospital.com", "is_active": True},
            {"id": "CNT-000002", "name": "Dr. Snehal Mahale", "department": "Surgery", "designation": "Senior Surgeon", "intercomm": "102", "mobile": "9825234567", "email": "dr.snehal@hospital.com", "is_active": True},
            {"id": "CNT-000003", "name": "ICU Incharge Desk", "department": "Intensive Care Unit", "designation": "Nursing Officer", "intercomm": "201", "mobile": "9825000201", "email": "icu@hospital.com", "is_active": True},
            {"id": "CNT-000004", "name": "Operation Theatre Desk", "department": "OT Complex", "designation": "OT Coordinator", "intercomm": "301", "mobile": "9825000301", "email": "ot@hospital.com", "is_active": True},
            {"id": "CNT-000005", "name": "Billing & TPA Cashless", "department": "Administration", "designation": "Billing Executive", "intercomm": "401", "mobile": "9825000401", "email": "billing@hospital.com", "is_active": True},
            {"id": "CNT-000006", "name": "Reception / Emergency Desk", "department": "Casualty", "designation": "Front Desk Officer", "intercomm": "501", "mobile": "9825000501", "email": "reception@hospital.com", "is_active": True},
        ]
        super().__init__(file_path, "Contact", "CNT", "contacts", seed)


class PrescriptionTemplateRepository(BaseJSONRepository):
    def __init__(self, file_path: Path = DATA_DIR / "prescription_templates.json"):
        seed = [
            {
                "id": "PRX-000001",
                "name": "Standard Essential Hypertension",
                "diagnosis": "Essential Hypertension (Stage 1/2)",
                "items": [
                    {"medicine_name": "Telmisartan 40mg", "dosage": "1 Tab", "frequency": "Once Daily (OD)", "timing": "Morning after breakfast", "duration_days": 30},
                    {"medicine_name": "Amlodipine 5mg", "dosage": "1 Tab", "frequency": "Once Daily (OD)", "timing": "Night before bed", "duration_days": 30},
                ],
                "instructions": "Monitor BP weekly. Report dizziness or peripheral edema.",
                "is_active": True,
            },
            {
                "id": "PRX-000002",
                "name": "Type 2 Diabetes Mellitus Starter",
                "diagnosis": "Type 2 Diabetes Mellitus",
                "items": [
                    {"medicine_name": "Metformin 500mg SR", "dosage": "1 Tab", "frequency": "Twice Daily (BD)", "timing": "With meals", "duration_days": 30},
                    {"medicine_name": "Glimepiride 1mg", "dosage": "1 Tab", "frequency": "Once Daily (OD)", "timing": "Before breakfast", "duration_days": 30},
                ],
                "instructions": "Maintain diabetic diet. Keep fast-acting sugar sweets available for hypoglycemia.",
                "is_active": True,
            },
        ]
        super().__init__(file_path, "PrescriptionTemplate", "PRX", "templates", seed)


# ==============================================================================
# 2. Patient & Visits Domain Repositories
# ==============================================================================

class PatientVisitRepository(BaseJSONRepository):
    """
    Manages longitudinal patient encounter visits.
    Maintains clean 1:N relationship between Patient identity (UHID) and multiple clinical visits.
    """
    def __init__(self, file_path: Path = DATA_DIR / "patient_visits.json"):
        super().__init__(file_path, "PatientVisit", "VST", "visits", [])

    def get_visits_for_patient(self, uhid: str) -> List[Dict[str, Any]]:
        clean_uhid = str(uhid).strip().lower()
        all_visits = self.get_all(active_only=False)
        return [v for v in all_visits if str(v.get("uhid") or v.get("patient_id") or "").strip().lower() == clean_uhid]

    def create_next_visit(self, uhid: str, patient_name: str, doctor: str, visit_type: str = "Follow-up", complaint: str = "", vitals: dict = None) -> Dict[str, Any]:
        with self._lock:
            existing = self.get_visits_for_patient(uhid)
            visit_no = len(existing) + 1
            record = {
                "patient_id": uhid,
                "uhid": uhid,
                "patient_name": patient_name,
                "visit_no": visit_no,
                "visit_date": now_ist_iso(),
                "visit_type": visit_type,
                "consulting_doctor": doctor,
                "chief_complaint": complaint,
                "vitals": vitals or {},
                "status": "Completed",
                "is_active": True,
            }
            return self.create(record)


# ==============================================================================
# 3. Hospital & Inpatient Domain Repositories
# ==============================================================================

class IndoorAdmissionRepository(BaseJSONRepository):
    """
    Manages IPD Indoor Admissions (Indoor Register).
    Guarantees sequential IPD numbers and bed occupancy updates.
    """
    def __init__(self, file_path: Path = DATA_DIR / "admissions.json"):
        super().__init__(file_path, "Admission", "ADM", "admissions", [])

    def admit_patient(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        bed_no = payload.get("bed_number")
        uhid = payload.get("uhid") or payload.get("patient_id")
        with bed_repo._lock, self._lock:
            data = self._read_data()
            ipd_seq = len(data.get(self.root_key, [])) + 1
            ipd_no = f"IPD-2026-{ipd_seq:04d}"

            record = dict(payload)
            record.setdefault("ipd_no", ipd_no)
            record.setdefault("admission_no", record.get("ipd_no") or ipd_no)
            record["status"] = "Admitted"
            record.setdefault("admission_date", datetime.now(IST).strftime("%Y-%m-%d"))
            record.setdefault("admission_time", datetime.now(IST).strftime("%H:%M"))

            # Save admission (create generates unique sequential id)
            new_admission = self.create(record)

            # Auto-occupy the bed in BedRepository (roll back admission if bed is already occupied)
            if bed_no:
                try:
                    bed_repo.allocate_bed(bed_no, new_admission["id"], uhid)
                except Exception:
                    try:
                        self.delete(new_admission["id"], hard=True)
                    except Exception:
                        pass
                    raise

            return new_admission

    def get_all(self, active_only: bool = True) -> List[Dict[str, Any]]:
        rows = super().get_all(active_only=active_only)
        for row in rows:
            if not row.get("admission_no"):
                row["admission_no"] = row.get("ipd_no") or row.get("id")
        return rows

    def get_by_id(self, record_id: str) -> Optional[Dict[str, Any]]:
        row = super().get_by_id(record_id)
        if row and not row.get("admission_no"):
            row["admission_no"] = row.get("ipd_no") or row.get("id")
        return row


class DischargeRepository(BaseJSONRepository):
    """
    Manages Patient Discharge Cards.
    Synchronizes discharge status with Indoor Admissions and frees allocated beds.
    """
    def __init__(self, file_path: Path = DATA_DIR / "discharges.json"):
        seed = []
        super().__init__(file_path, "Discharge", "DIS", "discharges", seed)

    def process_discharge(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        with self._lock:
            data = self._read_data()
            dis_seq = len(data.get(self.root_key, [])) + 1
            discharge_no = f"DIS-2026-{dis_seq:04d}"

            record = dict(payload)
            record.setdefault("discharge_no", discharge_no)
            record.setdefault("discharge_date", datetime.now(IST).strftime("%Y-%m-%d"))
            record.setdefault("discharge_time", datetime.now(IST).strftime("%H:%M"))

            discharge_record = self.create(record)

            # Update admission status to Discharged
            admission_id = record.get("admission_id")
            if admission_id:
                try:
                    admission_repo.update(admission_id, {
                        "status": "Discharged",
                        "discharge_id": discharge_record["id"],
                        "discharge_date": record["discharge_date"],
                    })
                except Exception:
                    pass

            # Release the bed
            bed_no = record.get("bed_number")
            if bed_no:
                bed_repo.release_bed(bed_no)

            return discharge_record


class DepositRepository(BaseJSONRepository):
    """
    Manages IPD Advance Deposits and Part Payments.
    """
    def __init__(self, file_path: Path = DATA_DIR / "deposits.json"):
        super().__init__(file_path, "Deposit", "DEP-REC", "deposits", [])

    def get_patient_deposits(self, uhid: str) -> List[Dict[str, Any]]:
        clean_uhid = str(uhid).strip().lower()
        items = self.get_all(active_only=False)
        return [it for it in items if str(it.get("uhid") or it.get("patient_id") or "").strip().lower() == clean_uhid]


class DrVisitProcedureRepository(BaseJSONRepository):
    """
    Manages Inpatient Doctor Rounds, Special Consultations, and Procedures.
    """
    def __init__(self, file_path: Path = DATA_DIR / "dr_visits_procedures.json"):
        super().__init__(file_path, "DrVisitProcedure", "DVP", "entries", [])


class OtEntryRepository(BaseJSONRepository):
    """
    Manages Operating Theatre (OT) Surgical Logs and Anesthesia records.
    """
    def __init__(self, file_path: Path = DATA_DIR / "ot_entries.json"):
        super().__init__(file_path, "OtEntry", "OT", "entries", [])


# ==============================================================================
# 4. Clinical, Diagnostics & Certificates Repositories
# ==============================================================================

class InvestigationRepository(BaseJSONRepository):
    """
    Manages Laboratory and Radiology test orders and reports.
    """
    def __init__(self, file_path: Path = DATA_DIR / "investigations.json"):
        super().__init__(file_path, "Investigation", "INV", "investigations", [])


class CertificateRepository(BaseJSONRepository):
    """
    Manages Medical Fitness, Medico-Legal (MLC), and Death Certificates.
    """
    def __init__(self, file_path: Path = DATA_DIR / "certificates.json"):
        super().__init__(file_path, "Certificate", "CERT", "certificates", [])


class OPDChargeRepository(BaseJSONRepository):
    """
    Manages OPD Charges Master catalog items.
    """
    def __init__(self, file_path: Path = DATA_DIR / "opd_charges.json"):
        super().__init__(file_path, "OPD Charge", "CHG", "charges", [])


class OPDProfileRepository(BaseJSONRepository):
    """
    Manages Multi-test OPD Profiles and Panels.
    """
    def __init__(self, file_path: Path = DATA_DIR / "opd_profiles.json"):
        super().__init__(file_path, "OPD Profile", "PRF", "profiles", [])


class VisitProcedureHeaderRepository(BaseJSONRepository):
    """
    Manages Inpatient Visit & Procedure Header Tariff categories.
    """
    def __init__(self, file_path: Path = DATA_DIR / "visit_procedure_headers.json"):
        super().__init__(file_path, "Visit Header", "VPH", "headers", [])


class AppointmentRepository(BaseJSONRepository):
    """
    Manages OPD Appointments & Sequential Daily Token Queues.
    """
    def __init__(self, file_path: Path = DATA_DIR / "appointments.json"):
        super().__init__(file_path, "Appointment", "APT", "appointments", [])

    def book_appointment(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        patient_name = (payload.get("patient_name") or "").strip()
        doctor_name = (payload.get("doctor_name") or "").strip()
        if not patient_name or not doctor_name:
            raise ValidationError("Patient name and consultant doctor are required.")

        appt_date = (payload.get("appointment_date") or datetime.now(IST).strftime("%Y-%m-%d")).strip()
        with self._lock:
            existing = [
                a for a in self.get_all(active_only=False)
                if str(a.get("appointment_date") or "") == appt_date
            ]
            token_no = f"OPD-{len(existing) + 1:03d}"
            record = dict(payload)
            record["patient_name"] = patient_name
            record["doctor_name"] = doctor_name
            record["appointment_date"] = appt_date
            record["token_no"] = record.get("token_no") or token_no
            record["status"] = record.get("status") or "Scheduled"
            record.setdefault("visit_type", "New Consultation")
            record.setdefault("is_active", True)
            return self.create(record)


class PharmacyDispenseRepository(BaseJSONRepository):
    """
    Manages Outpatient & Inpatient Pharmacy Dispensing with Atomic Inventory Deduction.
    """
    def __init__(self, file_path: Path = DATA_DIR / "pharmacy_dispenses.json"):
        super().__init__(file_path, "PharmacyDispense", "DSP", "dispenses", [])

    def dispense_items(self, payload: Dict[str, Any], medicine_store=None) -> Dict[str, Any]:
        import patients.medicine_storage as med_mod

        store = medicine_store or med_mod.medicine_storage
        items = payload.get("items") or []
        if not isinstance(items, list) or len(items) == 0:
            raise ValidationError("At least one medicine item is required to dispense.")

        with store._lock, self._lock:
            all_meds = store.get_all()
            resolved_lines: List[Dict[str, Any]] = []
            deductions: List[tuple] = []
            prev_states: List[tuple] = []

            for idx, line in enumerate(items, 1):
                med_id = (line.get("medicine_id") or "").strip()
                brand = (line.get("brand_name") or line.get("medicine_name") or "").strip()
                try:
                    qty = int(line.get("qty") or line.get("quantity") or 0)
                except (ValueError, TypeError):
                    raise ValidationError(f"Line #{idx}: invalid quantity.")

                if qty <= 0:
                    raise ValidationError(f"Line #{idx}: dispense quantity must be greater than zero.")

                med = None
                if med_id:
                    med = next((m for m in all_meds if str(m.get("id")) == med_id), None)
                if not med and brand:
                    med = next((m for m in all_meds if str(m.get("brandName") or "").lower() == brand.lower()), None)
                if not med:
                    raise ValidationError(f"Line #{idx}: medicine '{brand or med_id}' not found in Medicine Master.")

                raw_stock = med.get("stockQty") if med.get("stockQty") is not None else med.get("stock")
                current_stock = int(raw_stock or 0)
                if current_stock < qty:
                    raise ValidationError(
                        f"Insufficient stock for {med.get('brandName')}: available {current_stock}, requested {qty}."
                    )

                raw_price = med.get("sellingPrice") if med.get("sellingPrice") is not None else med.get("mrp")
                unit_price = float(raw_price or line.get("unit_price") or 0.0)
                line_total = round(unit_price * qty, 2)
                new_stock = current_stock - qty
                reorder_lvl = int(med.get("reorderLevel") or 10)
                new_avail = "Out of Stock" if new_stock <= 0 else ("Low Stock" if new_stock <= reorder_lvl else "In Stock")
                prev_states.append((med["id"], {"stockQty": current_stock, "availability": med.get("availability", "In Stock")}))
                deductions.append((med["id"], {"stockQty": new_stock, "availability": new_avail}))
                resolved_lines.append({
                    "medicine_id": med["id"],
                    "brand_name": med.get("brandName"),
                    "generic_name": med.get("genericName", ""),
                    "batch_no": med.get("batchNo", ""),
                    "qty": qty,
                    "unit_price": unit_price,
                    "line_total": line_total,
                    "dosage": line.get("dosage", ""),
                })

            # Deduct stock across validated lines, rolling back if dispense persistence fails
            applied: List[tuple] = []
            try:
                for (med_id, patch), prev in zip(deductions, prev_states):
                    store.update(med_id, patch)
                    applied.append(prev)

                total_amount = round(sum(l["line_total"] for l in resolved_lines), 2)
                existing = self.get_all(active_only=False)
                dispense_no = f"DSP-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
                record = {
                    "dispense_no": dispense_no,
                    "uhid": (payload.get("uhid") or payload.get("patient_id") or "").strip(),
                    "patient_id": (payload.get("uhid") or payload.get("patient_id") or "").strip(),
                    "patient_name": (payload.get("patient_name") or "Walk-in Patient").strip(),
                    "doctor_name": (payload.get("doctor_name") or "").strip(),
                    "visit_id": (payload.get("visit_id") or "").strip(),
                    "items": resolved_lines,
                    "total_amount": total_amount,
                    "payment_mode": (payload.get("payment_mode") or "Cash").strip(),
                    "dispensed_by": (payload.get("dispensed_by") or "Pharmacist").strip(),
                    "dispensed_at": now_ist_iso(),
                    "status": "Dispensed",
                    "is_active": True,
                }
                return self.create(record)
            except Exception:
                for m_id, prev_patch in reversed(applied):
                    try:
                        store.update(m_id, prev_patch)
                    except Exception:
                        pass
                raise


class NursingTaskRepository(BaseJSONRepository):
    """
    Manages Ward Nursing Station Vitals, MAR (Medication Administration Record), and Shift Handover.
    """
    def __init__(self, file_path: Path = DATA_DIR / "nursing_tasks.json"):
        super().__init__(file_path, "NursingTask", "NRS", "tasks", [])


class RefundRequestRepository(BaseJSONRepository):
    """
    Manages Patient Refund Requests & Controlled Approval Workflow (ISS-P2-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "refund_requests.json"):
        super().__init__(file_path, "RefundRequest", "RFD", "refunds", [])

    def submit_request(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        try:
            amount = round(float(payload.get("requested_amount") or 0.0), 2)
        except (ValueError, TypeError):
            raise ValidationError("Requested refund amount must be a valid number.")
        if amount <= 0:
            raise ValidationError("Refund amount must be greater than zero.")
        reason = (payload.get("reason") or "").strip()
        if not reason:
            raise ValidationError("Refund reason is required.")
        record = dict(payload)
        record["requested_amount"] = amount
        record["reason"] = reason
        record["status"] = "Pending"
        record.setdefault("requested_at", now_ist_iso())
        record.setdefault("is_active", True)
        return self.create(record)


class ExpenseRepository(BaseJSONRepository):
    """
    Manages Hospital Operational Expenses & Vendor Vouchers (ISS-P2-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "expenses.json"):
        super().__init__(file_path, "Expense", "EXP", "expenses", [])

    def record_expense(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        try:
            amount = round(float(payload.get("amount") or 0.0), 2)
        except (ValueError, TypeError):
            raise ValidationError("Expense amount must be a valid number.")
        if amount <= 0:
            raise ValidationError("Expense amount must be greater than zero.")
        desc = (payload.get("description") or "").strip()
        if not desc:
            raise ValidationError("Expense description is required.")
        record = dict(payload)
        record["amount"] = amount
        record["description"] = desc
        record.setdefault("date", datetime.now(IST).strftime("%Y-%m-%d"))
        record.setdefault("category", "General")
        record.setdefault("payment_mode", "Bank Transfer")
        record.setdefault("is_active", True)
        return self.create(record)


class CashierClosingRepository(BaseJSONRepository):
    """
    Manages Daily Cashier Shift Closings & Drawer Reconciliation (ISS-P2-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "cashier_closings.json"):
        super().__init__(file_path, "CashierClosing", "CLS", "closings", [])

    def submit_closing(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        def _num(key: str) -> float:
            try:
                val = round(float(payload.get(key) or 0.0), 2)
            except (ValueError, TypeError):
                raise ValidationError(f"Field '{key}' must be a valid number.")
            if val < 0:
                raise ValidationError(f"Field '{key}' cannot be negative.")
            return val

        opening = _num("opening_cash")
        cash_collected = _num("cash_collected")
        upi_collected = _num("upi_collected")
        card_collected = _num("card_collected")
        refunds = _num("total_refunds")
        actual_cash = _num("actual_cash_counted")
        expected_drawer = round(opening + cash_collected - refunds, 2)
        variance = round(actual_cash - expected_drawer, 2)

        record = dict(payload)
        record["opening_cash"] = opening
        record["cash_collected"] = cash_collected
        record["upi_collected"] = upi_collected
        record["card_collected"] = card_collected
        record["total_refunds"] = refunds
        record["expected_drawer"] = expected_drawer
        record["actual_cash_counted"] = actual_cash
        record["variance"] = variance
        record.setdefault("closing_date", datetime.now(IST).strftime("%Y-%m-%d"))
        record.setdefault("shift", "Day")
        record.setdefault("status", "Submitted")
        record.setdefault("is_active", True)
        return self.create(record)


class TPAClaimRepository(BaseJSONRepository):
    """
    Manages Insurance / TPA Pre-Authorization & Claim Settlements (ISS-P2-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "tpa_claims.json"):
        super().__init__(file_path, "TPAClaim", "TPA", "claims", [])

    def submit_claim(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        patient_name = (payload.get("patient_name") or "").strip()
        insurer = (payload.get("insurance_company") or "").strip()
        if not patient_name or not insurer:
            raise ValidationError("Patient name and Insurance/TPA company are required.")
        try:
            claimed = round(float(payload.get("claimed_amount") or 0.0), 2)
            approved = round(float(payload.get("approved_amount") or 0.0), 2)
        except (ValueError, TypeError):
            raise ValidationError("Claim amounts must be valid numbers.")
        if claimed <= 0 or approved < 0 or approved > claimed:
            raise ValidationError("Invalid claimed or approved amount.")
        record = dict(payload)
        record["patient_name"] = patient_name
        record["insurance_company"] = insurer
        record["claimed_amount"] = claimed
        record["approved_amount"] = approved
        record.setdefault("status", "Pre-Auth Requested")
        record.setdefault("is_active", True)
        return self.create(record)


class BranchRepository(BaseJSONRepository):
    """
    Manages Multi-Branch Hospital Campuses & Facility Metadata (ISS-P3-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "branches.json"):
        seed = [
            {
                "id": "BRN-000001",
                "code": "MAIN",
                "name": "Mixu Hospital — Main Campus",
                "city": "Surat",
                "phone": "+91 261 2400100",
                "accreditation": "NABH Accredited",
                "is_primary": True,
                "is_active": True,
            }
        ]
        super().__init__(file_path, "Branch", "BRN", "branches", seed)


class BloodBankRepository(BaseJSONRepository):
    """
    Manages Blood Bank Component Inventory, Cross-Matching Reservations, and Issue Tracking (ISS-P3-01).
    """
    def __init__(self, file_path: Path = DATA_DIR / "blood_bank.json"):
        super().__init__(file_path, "BloodUnit", "BLD", "units", [])

    def add_unit(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        bag_no = (payload.get("bag_no") or "").strip().upper()
        blood_group = (payload.get("blood_group") or "").strip().upper()
        component = (payload.get("component") or "PRBC").strip()
        expiry_date = (payload.get("expiry_date") or "").strip()
        if not bag_no or not blood_group or not expiry_date:
            raise ValidationError("Bag number, blood group, and expiry date are required.")

        existing = self.get_all(active_only=False)
        if any(str(u.get("bag_no") or "").strip().upper() == bag_no for u in existing):
            raise ValidationError(f"Blood bag '{bag_no}' is already registered.")

        record = dict(payload)
        record["bag_no"] = bag_no
        record["blood_group"] = blood_group
        record["component"] = component
        record["expiry_date"] = expiry_date
        record["status"] = "Available"
        record.setdefault("branch_code", "MAIN")
        record.setdefault("is_active", True)
        return self.create(record)

    def reserve_or_issue(self, unit_id: str, action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        unit = self.get_by_id(unit_id)
        if not unit:
            raise RecordNotFoundError(f"BloodUnit '{unit_id}' not found.")
        current_status = unit.get("status", "Available")
        if current_status in ("Issued", "Expired", "Discarded"):
            raise ValidationError(f"Cannot {action} blood bag '{unit.get('bag_no')}' with status '{current_status}'.")

        uhid = (payload.get("uhid") or "").strip()
        patient_name = (payload.get("patient_name") or "").strip()
        if not uhid and not patient_name:
            raise ValidationError("Target patient UHID or patient name is required.")

        if action == "reserve":
            return self.update(unit_id, {
                "status": "Reserved",
                "reserved_uhid": uhid,
                "reserved_patient_name": patient_name,
                "cross_matched_at": now_ist_iso(),
            })
        elif action == "issue":
            return self.update(unit_id, {
                "status": "Issued",
                "issued_uhid": uhid or unit.get("reserved_uhid", ""),
                "issued_patient_name": patient_name or unit.get("reserved_patient_name", ""),
                "issued_at": now_ist_iso(),
            })
        raise ValidationError(f"Unsupported blood bank action '{action}'.")


# Singleton Instances Exported for Dependency Injection across Views & Tests
department_repo = DepartmentRepository()
room_type_repo = RoomTypeRepository()
bed_repo = BedRepository()
operation_group_repo = OperationGroupRepository()
insurance_repo = InsuranceCompanyRepository()
visiting_type_repo = VisitingTypeRepository()
short_form_repo = ShortFormRepository()
advice_repo = AdviceRepository()
contact_repo = ContactRepository()
prescription_template_repo = PrescriptionTemplateRepository()
patient_visit_repo = PatientVisitRepository()
admission_repo = IndoorAdmissionRepository()
discharge_repo = DischargeRepository()
deposit_repo = DepositRepository()
dr_visit_procedure_repo = DrVisitProcedureRepository()
ot_repo = OtEntryRepository()
investigation_repo = InvestigationRepository()
certificate_repo = CertificateRepository()
opd_charge_repo = OPDChargeRepository()
opd_profile_repo = OPDProfileRepository()
visit_header_repo = VisitProcedureHeaderRepository()
appointment_repo = AppointmentRepository()
pharmacy_dispense_repo = PharmacyDispenseRepository()
nursing_task_repo = NursingTaskRepository()
refund_repo = RefundRequestRepository()
expense_repo = ExpenseRepository()
cashier_closing_repo = CashierClosingRepository()
tpa_claim_repo = TPAClaimRepository()
branch_repo = BranchRepository()
blood_bank_repo = BloodBankRepository()
