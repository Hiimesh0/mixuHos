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

    def transfer_bed(self, admission_id: str, new_bed_number: str, reason: str = "") -> Dict[str, Any]:
        """Atomically transfer an admitted patient to a vacant bed and log tariff segment."""
        with bed_repo._lock, self._lock:
            adm = self.get_by_id(admission_id)
            if not adm:
                raise RecordNotFoundError(f"Admission '{admission_id}' not found.")
            if str(adm.get("status") or "").lower() != "admitted":
                raise ValidationError(f"Cannot transfer bed: admission '{admission_id}' is {adm.get('status')}.")

            old_bed_no = (adm.get("bed_number") or "").strip()
            new_bed_clean = str(new_bed_number or "").strip()
            if not new_bed_clean:
                raise ValidationError("Target bed_number is required.")
            if old_bed_no.lower() == new_bed_clean.lower():
                raise ValidationError("Target bed is the same as current bed.")

            all_beds = bed_repo.get_all(active_only=False)
            target_bed = next((b for b in all_beds if str(b.get("bed_number") or "").strip().lower() == new_bed_clean.lower()), None)
            if not target_bed:
                raise ValidationError(f"Target bed '{new_bed_clean}' not found.")

            # Allocate new bed first (raises ValidationError if occupied)
            uhid = adm.get("uhid") or adm.get("patient_id") or ""
            bed_repo.allocate_bed(new_bed_clean, admission_id, uhid)
            if old_bed_no:
                bed_repo.release_bed(old_bed_no)

            transfers = list(adm.get("bed_transfers") or [])
            transfers.append({
                "from_bed": old_bed_no,
                "to_bed": target_bed.get("bed_number"),
                "from_rate": float(adm.get("daily_rate") or 0.0),
                "to_rate": float(target_bed.get("daily_rate") or 0.0),
                "reason": reason,
                "transferred_at": now_ist_iso(),
            })
            return self.update(admission_id, {
                "bed_number": target_bed.get("bed_number"),
                "ward_name": target_bed.get("ward_name", adm.get("ward_name", "")),
                "daily_rate": float(target_bed.get("daily_rate") or 0.0),
                "bed_transfers": transfers,
            })

    def get_running_bill(self, admission_id: str) -> Dict[str, Any]:
        """Aggregate Room Stay, Dr Visits, OT, Investigations, IPD Pharmacy, and Deposits."""
        from .bill_storage import bill_storage
        adm = self.get_by_id(admission_id)
        if not adm:
            raise RecordNotFoundError(f"Admission '{admission_id}' not found.")
        uhid = str(adm.get("uhid") or adm.get("patient_id") or "").strip().lower()

        # Room charges (minimum 1 day)
        ad_date_str = str(adm.get("admission_date") or datetime.now(IST).strftime("%Y-%m-%d"))[:10]
        end_date_str = str(adm.get("discharge_date") or datetime.now(IST).strftime("%Y-%m-%d"))[:10]
        try:
            d1 = datetime.strptime(ad_date_str, "%Y-%m-%d").date()
            d2 = datetime.strptime(end_date_str, "%Y-%m-%d").date()
            stay_days = max(1, (d2 - d1).days + 1)
        except Exception:
            stay_days = 1

        daily_rate = float(adm.get("daily_rate") or 0.0)
        if daily_rate <= 0 and adm.get("bed_number"):
            b_rec = next((b for b in bed_repo.get_all(active_only=False) if str(b.get("bed_number") or "").lower() == str(adm.get("bed_number")).lower()), None)
            daily_rate = float(b_rec.get("daily_rate") or 0.0) if b_rec else 0.0
        room_total = round(daily_rate * stay_days, 2)

        def _match_uhid(rec):
            return any(str(rec.get(k) or "").strip().lower() == uhid for k in ("uhid", "patient_id", "patientId"))

        dr_visits = [r for r in dr_visit_procedure_repo.get_all(active_only=True) if _match_uhid(r)]
        dr_total = round(sum(float(r.get("charges") or r.get("amount") or r.get("total_amount") or 0.0) for r in dr_visits), 2)

        ot_list = [r for r in ot_repo.get_all(active_only=True) if _match_uhid(r)]
        ot_total = round(sum(float(r.get("total_charges") or r.get("charges") or r.get("amount") or 0.0) for r in ot_list), 2)

        inv_list = [r for r in investigation_repo.get_all(active_only=True) if _match_uhid(r)]
        inv_total = round(sum(float(r.get("price") or 0.0) for r in inv_list), 2)

        phm_list = [
            r for r in pharmacy_dispense_repo.get_all(active_only=True)
            if _match_uhid(r) and "credit" in str(r.get("payment_mode") or "").lower() and str(r.get("status") or "") != "Returned"
        ]
        phm_total = round(sum(max(0.0, float(r.get("total_amount") or 0.0) - float(r.get("return_amount") or 0.0)) for r in phm_list), 2)

        dep_list = [r for r in deposit_repo.get_all(active_only=True) if _match_uhid(r)]
        dep_total = round(sum(float(r.get("amount") or 0.0) for r in dep_list), 2)

        paid_bills = [r for r in bill_storage.get_all() if _match_uhid(r)]
        bills_paid = round(sum(float(r.get("totalReceived") or 0.0) for r in paid_bills), 2)

        gross_total = round(room_total + dr_total + ot_total + inv_total + phm_total, 2)
        net_due = round(max(0.0, gross_total - dep_total - bills_paid), 2)

        return {
            "admission_id": adm["id"],
            "ipd_no": adm.get("ipd_no"),
            "uhid": adm.get("uhid"),
            "bed_number": adm.get("bed_number"),
            "stay_days": stay_days,
            "breakdown": {
                "room_charges": room_total,
                "doctor_visits_procedures": dr_total,
                "ot_surgery": ot_total,
                "investigations_lab": inv_total,
                "ipd_pharmacy_credit": phm_total,
            },
            "gross_total": gross_total,
            "deposits_total": dep_total,
            "bills_paid": bills_paid,
            "net_due": net_due,
            "is_cleared": net_due <= 0.0,
        }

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
            admission_id = record.get("admission_id")
            adm_record = admission_repo.get_by_id(admission_id) if admission_id else None
            if adm_record and str(adm_record.get("status") or "").strip().lower() == "discharged":
                raise ValidationError(f"Admission '{admission_id}' is already discharged.")

            if bool(record.get("require_billing_clearance", False)) and admission_id and adm_record:
                running = admission_repo.get_running_bill(admission_id)
                if running["net_due"] > 0:
                    raise ValidationError(
                        f"Discharge blocked by billing clearance rule: pending IPD balance ₹{running['net_due']:.2f}."
                    )

            record.setdefault("discharge_no", discharge_no)
            record.setdefault("discharge_date", datetime.now(IST).strftime("%Y-%m-%d"))
            record.setdefault("discharge_time", datetime.now(IST).strftime("%H:%M"))
            if not record.get("bed_number") and adm_record and adm_record.get("bed_number"):
                record["bed_number"] = adm_record["bed_number"]

            discharge_record = self.create(record)

            # Update admission status to Discharged
            if admission_id and adm_record:
                admission_repo.update(admission_id, {
                    "status": "Discharged",
                    "discharge_id": discharge_record["id"],
                    "discharge_date": record["discharge_date"],
                })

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
    Manages Operating Theatre (OT) Scheduling, WHO Pre-Op Checklists, Consumables & Surgical Logs.
    """
    DEFAULT_CHECKLIST = {
        "consent_signed": False,
        "npo_verified": False,
        "site_marked": False,
        "anesthesia_safety_check": False,
        "antibiotic_prophylaxis": False,
    }

    def __init__(self, file_path: Path = DATA_DIR / "ot_entries.json"):
        super().__init__(file_path, "OtEntry", "OT", "entries", [])

    @staticmethod
    def _time_to_minutes(t_str: str) -> Optional[int]:
        try:
            parts = str(t_str or "").strip().split(":")
            if len(parts) != 2:
                return None
            return int(parts[0]) * 60 + int(parts[1])
        except (ValueError, TypeError):
            return None

    def _check_room_conflict(
        self,
        ot_room: str,
        surgery_date: str,
        start_time: str,
        end_time: str,
        exclude_id: Optional[str] = None,
    ) -> None:
        if not ot_room or not surgery_date or not start_time or not end_time:
            return
        s_min = self._time_to_minutes(start_time)
        e_min = self._time_to_minutes(end_time)
        if s_min is None or e_min is None:
            return
        if e_min <= s_min:
            raise ValidationError("End time must be after start time.")
        for rec in self.get_all(active_only=True):
            if exclude_id and rec.get("id") == exclude_id:
                continue
            if str(rec.get("status") or "") == "Cancelled":
                continue
            if str(rec.get("ot_room") or "OT-1").strip().lower() != ot_room.strip().lower():
                continue
            if str(rec.get("surgery_date") or "")[:10] != str(surgery_date)[:10]:
                continue
            r_s = self._time_to_minutes(rec.get("start_time") or "")
            r_e = self._time_to_minutes(rec.get("end_time") or "")
            if r_s is not None and r_e is not None and s_min < r_e and e_min > r_s:
                raise ValidationError(
                    f"OT Room '{ot_room}' is already booked on {surgery_date} from {rec.get('start_time')} to {rec.get('end_time')} ({rec.get('procedure_name')})."
                )

    @staticmethod
    def _normalize_consumables(raw_list: Any) -> Tuple[List[Dict[str, Any]], float]:
        items: List[Dict[str, Any]] = []
        total = 0.0
        if isinstance(raw_list, list):
            for c in raw_list:
                if not isinstance(c, dict):
                    continue
                name = str(c.get("item_name") or "").strip()
                if not name:
                    continue
                qty = max(0.0, float(c.get("qty") or 1))
                unit_price = max(0.0, float(c.get("unit_price") or 0))
                amt = round(qty * unit_price, 2)
                items.append({
                    "item_name": name,
                    "qty": qty,
                    "unit_price": unit_price,
                    "amount": amt,
                })
                total += amt
        return items, round(total, 2)

    def schedule_or_log(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        procedure = str(payload.get("procedure_name") or "").strip()
        if not procedure:
            raise ValidationError("Procedure / surgery name is required.")
        surgery_date = str(payload.get("surgery_date") or datetime.now(IST).strftime("%Y-%m-%d"))[:10]
        ot_room = str(payload.get("ot_room") or "OT-1").strip()
        start_time = str(payload.get("start_time") or "09:00").strip()
        end_time = str(payload.get("end_time") or "10:30").strip()
        req_status = str(payload.get("status") or "Scheduled").strip()

        if req_status != "Cancelled":
            self._check_room_conflict(ot_room, surgery_date, start_time, end_time)

        checklist = dict(self.DEFAULT_CHECKLIST)
        if isinstance(payload.get("pre_op_checklist"), dict):
            for k in checklist:
                if k in payload["pre_op_checklist"]:
                    checklist[k] = bool(payload["pre_op_checklist"][k])

        consumables, consumables_total = self._normalize_consumables(payload.get("consumables"))
        charges = round(max(0.0, float(payload.get("charges") or 0.0)), 2)
        total_charges = round(charges + consumables_total, 2)

        today_compact = datetime.now(IST).strftime("%Y%m%d")
        seq = len(self.get_all(active_only=False)) + 1

        record = dict(payload)
        record["ot_no"] = str(payload.get("ot_no") or f"OT-{today_compact}-{seq:04d}")
        record["ot_room"] = ot_room
        record["surgery_date"] = surgery_date
        record["start_time"] = start_time
        record["end_time"] = end_time
        record["procedure_name"] = procedure
        record["status"] = req_status
        record["pre_op_checklist"] = checklist
        record["consumables"] = consumables
        record["charges"] = charges
        record["consumables_total"] = consumables_total
        record["total_charges"] = total_charges
        record.setdefault("is_active", True)
        return self.create(record)

    def update_ot_entry(self, ot_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        existing = self.get_by_id(ot_id)
        if not existing:
            raise RecordNotFoundError(f"OT record '{ot_id}' not found.")

        merged = dict(existing)
        merged.update(payload)
        if str(merged.get("status") or "") != "Cancelled":
            self._check_room_conflict(
                str(merged.get("ot_room") or "OT-1"),
                str(merged.get("surgery_date") or ""),
                str(merged.get("start_time") or ""),
                str(merged.get("end_time") or ""),
                exclude_id=ot_id,
            )

        if "pre_op_checklist" in payload and isinstance(payload["pre_op_checklist"], dict):
            chk = dict(existing.get("pre_op_checklist") or self.DEFAULT_CHECKLIST)
            for k in self.DEFAULT_CHECKLIST:
                if k in payload["pre_op_checklist"]:
                    chk[k] = bool(payload["pre_op_checklist"][k])
            merged["pre_op_checklist"] = chk

        consumables, consumables_total = self._normalize_consumables(
            payload["consumables"] if "consumables" in payload else existing.get("consumables")
        )
        charges = round(max(0.0, float(merged.get("charges") or 0.0)), 2)
        merged["consumables"] = consumables
        merged["charges"] = charges
        merged["consumables_total"] = consumables_total
        merged["total_charges"] = round(charges + consumables_total, 2)
        return self.update(ot_id, merged)

    def perform_action(self, ot_id: str, action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        existing = self.get_by_id(ot_id)
        if not existing:
            raise RecordNotFoundError(f"OT record '{ot_id}' not found.")
        act = action.strip().lower()
        now_str = datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S")
        chk = dict(existing.get("pre_op_checklist") or self.DEFAULT_CHECKLIST)
        if isinstance(payload.get("pre_op_checklist"), dict):
            for k in self.DEFAULT_CHECKLIST:
                if k in payload["pre_op_checklist"]:
                    chk[k] = bool(payload["pre_op_checklist"][k])

        if act == "pre-op-check":
            all_done = all(chk.values())
            updates: Dict[str, Any] = {
                "pre_op_checklist": chk,
                "pre_op_checked_at": now_str,
            }
            if all_done and existing.get("status") == "Scheduled":
                updates["status"] = "Pre-Op Ready"
            return self.update_ot_entry(ot_id, updates)

        if act == "start":
            if not (chk.get("consent_signed") and chk.get("anesthesia_safety_check")):
                raise ValidationError("Consent signed and Anesthesia safety check must be completed before starting surgery.")
            return self.update_ot_entry(ot_id, {
                "pre_op_checklist": chk,
                "status": "In Surgery",
                "actual_start_at": now_str,
            })

        if act == "complete":
            updates = {
                "pre_op_checklist": chk,
                "status": "Completed",
                "completed_at": now_str,
            }
            for f in ("post_op_diagnosis", "surgical_note", "charges", "consumables"):
                if f in payload:
                    updates[f] = payload[f]
            return self.update_ot_entry(ot_id, updates)

        if act == "cancel":
            return self.update_ot_entry(ot_id, {
                "status": "Cancelled",
                "cancel_reason": str(payload.get("reason") or payload.get("cancel_reason") or "Cancelled by OT team"),
                "cancelled_at": now_str,
            })

        raise ValidationError(f"Unsupported OT action '{action}'.")


# ==============================================================================
# 4. Clinical, Diagnostics & Certificates Repositories
# ==============================================================================

class LabTestMasterRepository(BaseJSONRepository):
    """
    Catalog of Laboratory Test Panels with analyte components and normal reference ranges.
    """
    def __init__(self, file_path: Path = DATA_DIR / "lab_tests.json"):
        seed = [
            {
                "id": "LABT-000001", "code": "CBC", "name": "Complete Blood Count (CBC)", "category": "Hematology",
                "sample_type": "EDTA Whole Blood", "price": 350.0, "is_active": True,
                "parameters": [
                    {"parameter": "Hemoglobin", "unit": "g/dL", "ref_min": 12.0, "ref_max": 17.5, "ref_range": "12.0 - 17.5"},
                    {"parameter": "Total WBC Count", "unit": "cells/cumm", "ref_min": 4000, "ref_max": 11000, "ref_range": "4000 - 11000"},
                    {"parameter": "Platelet Count", "unit": "lakh/cumm", "ref_min": 1.5, "ref_max": 4.5, "ref_range": "1.5 - 4.5"},
                ],
            },
            {
                "id": "LABT-000002", "code": "LFT", "name": "Liver Function Test (LFT)", "category": "Biochemistry",
                "sample_type": "Serum", "price": 650.0, "is_active": True,
                "parameters": [
                    {"parameter": "Total Bilirubin", "unit": "mg/dL", "ref_min": 0.2, "ref_max": 1.2, "ref_range": "0.2 - 1.2"},
                    {"parameter": "SGOT (AST)", "unit": "U/L", "ref_min": 5, "ref_max": 40, "ref_range": "5 - 40"},
                    {"parameter": "SGPT (ALT)", "unit": "U/L", "ref_min": 7, "ref_max": 56, "ref_range": "7 - 56"},
                ],
            },
            {
                "id": "LABT-000003", "code": "RFT", "name": "Renal Function Test (RFT)", "category": "Biochemistry",
                "sample_type": "Serum", "price": 550.0, "is_active": True,
                "parameters": [
                    {"parameter": "Serum Creatinine", "unit": "mg/dL", "ref_min": 0.6, "ref_max": 1.3, "ref_range": "0.6 - 1.3"},
                    {"parameter": "Blood Urea", "unit": "mg/dL", "ref_min": 15, "ref_max": 45, "ref_range": "15 - 45"},
                    {"parameter": "Serum Uric Acid", "unit": "mg/dL", "ref_min": 3.5, "ref_max": 7.2, "ref_range": "3.5 - 7.2"},
                ],
            },
            {
                "id": "LABT-000004", "code": "FBS", "name": "Fasting Blood Sugar (FBS)", "category": "Biochemistry",
                "sample_type": "Fluoride Plasma", "price": 120.0, "is_active": True,
                "parameters": [
                    {"parameter": "Fasting Glucose", "unit": "mg/dL", "ref_min": 70, "ref_max": 100, "ref_range": "70 - 100"},
                ],
            },
            {
                "id": "LABT-000005", "code": "TFT", "name": "Thyroid Profile (T3/T4/TSH)", "category": "Biochemistry",
                "sample_type": "Serum", "price": 750.0, "is_active": True,
                "parameters": [
                    {"parameter": "TSH", "unit": "uIU/mL", "ref_min": 0.4, "ref_max": 4.2, "ref_range": "0.4 - 4.2"},
                    {"parameter": "Total T3", "unit": "ng/dL", "ref_min": 80, "ref_max": 200, "ref_range": "80 - 200"},
                    {"parameter": "Total T4", "unit": "ug/dL", "ref_min": 5.0, "ref_max": 12.0, "ref_range": "5.0 - 12.0"},
                ],
            },
        ]
        super().__init__(file_path, "LabTestMaster", "LABT", "lab_tests", seed)


class InvestigationRepository(BaseJSONRepository):
    """
    Manages Laboratory and Radiology test orders, sample barcoding, structured analyte results, and verification.
    """
    def __init__(self, file_path: Path = DATA_DIR / "investigations.json"):
        super().__init__(file_path, "Investigation", "INV", "investigations", [])

    @staticmethod
    def _compute_flag(val_str: Any, ref_min: Any, ref_max: Any) -> str:
        try:
            num = float(str(val_str).strip())
            if ref_min is not None and str(ref_min) != "" and num < float(ref_min):
                return "Low"
            if ref_max is not None and str(ref_max) != "" and num > float(ref_max):
                return "High"
            return "Normal"
        except (ValueError, TypeError):
            return "Normal"

    def create_order(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        uhid = (payload.get("uhid") or payload.get("patient_id") or "").strip()
        patient_name = (payload.get("patient_name") or "").strip()
        test_name = (payload.get("test_name") or "").strip()
        if not test_name:
            raise ValidationError("Test name is required.")

        # Match against LabTestMaster to auto-populate analyte parameters & reference ranges
        master_tests = lab_test_repo.get_all(active_only=True)
        matched = next(
            (t for t in master_tests if (payload.get("test_id") and t.get("id") == payload.get("test_id")) or str(t.get("name") or "").lower() == test_name.lower() or str(t.get("code") or "").lower() == test_name.lower()),
            None,
        )
        results = list(payload.get("results") or [])
        if not results and matched:
            results = [
                {
                    "parameter": p.get("parameter"),
                    "value": "",
                    "unit": p.get("unit", ""),
                    "ref_min": p.get("ref_min"),
                    "ref_max": p.get("ref_max"),
                    "ref_range": p.get("ref_range", ""),
                    "flag": "Normal",
                }
                for p in (matched.get("parameters") or [])
            ]

        with self._lock:
            existing = self.get_all(active_only=False)
            order_no = (payload.get("order_no") or f"INV-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}").strip()
            record = dict(payload)
            record.update({
                "order_no": order_no,
                "uhid": uhid,
                "patient_id": uhid,
                "patient_name": patient_name or uhid,
                "test_name": matched.get("name") if matched else test_name,
                "test_id": matched.get("id") if matched else (payload.get("test_id") or ""),
                "category": (payload.get("category") or (matched.get("category") if matched else "Pathology")).strip(),
                "sample_type": (payload.get("sample_type") or (matched.get("sample_type") if matched else "Blood/Serum")).strip(),
                "price": float(payload.get("price") or (matched.get("price") if matched else 0.0)),
                "order_date": (payload.get("order_date") or datetime.now(IST).strftime("%Y-%m-%d")).strip(),
                "sample_status": payload.get("sample_status") or "Pending",
                "results": results,
                "doctor_reviewed": False,
                "is_active": True,
            })
            return self.create(record)

    def collect_sample(self, inv_id: str, collector: str = "") -> Dict[str, Any]:
        with self._lock:
            inv = self.get_by_id(inv_id)
            if not inv:
                raise RecordNotFoundError(f"Investigation '{inv_id}' not found.")
            barcode = inv.get("sample_barcode") or f"SMP-{datetime.now(IST).strftime('%Y%m%d')}-{inv_id[-4:]}"
            return self.update(inv_id, {
                "sample_status": "Sample Collected",
                "sample_barcode": barcode,
                "lab_id": inv.get("lab_id") or barcode,
                "collected_by": collector or "Lab Technician",
                "collected_at": now_ist_iso(),
            })

    def enter_results(self, inv_id: str, payload: Dict[str, Any], actor_name: str = "") -> Dict[str, Any]:
        with self._lock:
            inv = self.get_by_id(inv_id)
            if not inv:
                raise RecordNotFoundError(f"Investigation '{inv_id}' not found.")
            raw_results = payload.get("results") or inv.get("results") or []
            computed_results: List[Dict[str, Any]] = []
            for r in raw_results:
                flag = r.get("flag") or self._compute_flag(r.get("value"), r.get("ref_min"), r.get("ref_max"))
                # Recompute automatically when numeric ref bounds are present
                if r.get("ref_min") is not None or r.get("ref_max") is not None:
                    flag = self._compute_flag(r.get("value"), r.get("ref_min"), r.get("ref_max"))
                computed_results.append({**r, "flag": flag})

            verify = bool(payload.get("verify", False))
            patch: Dict[str, Any] = {
                "results": computed_results,
                "impression": (payload.get("impression") if payload.get("impression") is not None else inv.get("impression", "")),
                "lab_id": (payload.get("lab_id") or inv.get("lab_id") or ""),
                "sample_status": "Completed" if verify else "Processing",
                "entered_by": actor_name or "Lab Technician",
                "entered_at": now_ist_iso(),
            }
            if verify:
                patch["verified_by"] = actor_name or "Pathologist"
                patch["verified_at"] = now_ist_iso()
            return self.update(inv_id, patch)

    def mark_doctor_reviewed(self, inv_id: str, doctor_name: str = "") -> Dict[str, Any]:
        with self._lock:
            inv = self.get_by_id(inv_id)
            if not inv:
                raise RecordNotFoundError(f"Investigation '{inv_id}' not found.")
            return self.update(inv_id, {
                "doctor_reviewed": True,
                "reviewed_by": doctor_name or "Consultant Doctor",
                "reviewed_at": now_ist_iso(),
            })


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
        idem_key = (payload.get("idempotency_key") or "").strip()
        if idem_key:
            existing_match = next(
                (d for d in self.get_all(active_only=False) if (d.get("idempotency_key") or "").strip() == idem_key),
                None,
            )
            if existing_match:
                return existing_match

        prescription_id = (payload.get("prescription_id") or "").strip()
        rx_order = None
        if prescription_id:
            rx_order = prescription_order_repo.get_by_id(prescription_id)
            if not rx_order:
                raise ValidationError(f"Prescription '{prescription_id}' not found.")
            if str(rx_order.get("status") or "").lower() in ("cancelled", "dispensed"):
                raise ValidationError(f"Prescription '{rx_order.get('rx_no') or prescription_id}' is already {rx_order.get('status')}.")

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

                # Check if FEFO batches exist for this medicine
                med_batches = [b for b in medicine_batch_repo.get_all(active_only=True) if str(b.get("medicine_id")) == str(med["id"])]
                today_str = datetime.now(IST).strftime("%Y-%m-%d")

                if med_batches:
                    valid_batches = sorted(
                        [b for b in med_batches if int(b.get("qty_available") or 0) > 0 and str(b.get("expiry_date") or "9999-12-31") >= today_str],
                        key=lambda x: str(x.get("expiry_date") or "9999-12-31"),
                    )
                    avail_fefo = sum(int(b.get("qty_available") or 0) for b in valid_batches)
                    if avail_fefo < qty:
                        raise ValidationError(
                            f"Insufficient non-expired batch stock for {med.get('brandName')}: available {avail_fefo}, requested {qty}."
                        )
                    rem = qty
                    batch_allocs = []
                    for vb in valid_batches:
                        if rem <= 0:
                            break
                        take = min(rem, int(vb.get("qty_available") or 0))
                        batch_allocs.append((vb, take))
                        rem -= take
                    raw_price = valid_batches[0].get("selling_price") or med.get("sellingPrice") or med.get("mrp")
                    unit_price = float(raw_price or line.get("unit_price") or 0.0)
                    line_total = round(unit_price * qty, 2)
                    new_stock = avail_fefo - qty
                    reorder_lvl = int(med.get("reorderLevel") or 10)
                    new_avail = "Out of Stock" if new_stock <= 0 else ("Low Stock" if new_stock <= reorder_lvl else "In Stock")
                    prev_states.append((med["id"], {"stockQty": int(med.get("stockQty") or 0), "availability": med.get("availability", "In Stock")}, batch_allocs))
                    deductions.append((med["id"], {"stockQty": new_stock, "availability": new_avail}, batch_allocs))
                    resolved_lines.append({
                        "medicine_id": med["id"],
                        "brand_name": med.get("brandName"),
                        "generic_name": med.get("genericName", ""),
                        "batch_no": ", ".join(f"{vb.get('batch_no')}({t})" for vb, t in batch_allocs),
                        "batch_allocations": [{"batch_id": vb["id"], "batch_no": vb.get("batch_no"), "qty": t} for vb, t in batch_allocs],
                        "qty": qty,
                        "unit_price": unit_price,
                        "line_total": line_total,
                        "dosage": line.get("dosage", ""),
                    })
                else:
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
                    prev_states.append((med["id"], {"stockQty": current_stock, "availability": med.get("availability", "In Stock")}, []))
                    deductions.append((med["id"], {"stockQty": new_stock, "availability": new_avail}, []))
                    resolved_lines.append({
                        "medicine_id": med["id"],
                        "brand_name": med.get("brandName"),
                        "generic_name": med.get("genericName", ""),
                        "batch_no": med.get("batchNo", ""),
                        "batch_allocations": [],
                        "qty": qty,
                        "unit_price": unit_price,
                        "line_total": line_total,
                        "dosage": line.get("dosage", ""),
                    })

            # Deduct stock across validated lines, rolling back if dispense persistence fails
            applied: List[tuple] = []
            applied_batches: List[tuple] = []
            try:
                for (med_id, patch, b_allocs), prev in zip(deductions, prev_states):
                    for vb, take in b_allocs:
                        old_q = int(vb.get("qty_available") or 0)
                        medicine_batch_repo.update(vb["id"], {"qty_available": old_q - take})
                        applied_batches.append((vb["id"], old_q))
                    store.update(med_id, patch)
                    applied.append(prev)

                total_amount = round(sum(l["line_total"] for l in resolved_lines), 2)
                existing = self.get_all(active_only=False)
                dispense_no = f"DSP-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
                record = {
                    "dispense_no": dispense_no,
                    "prescription_id": prescription_id,
                    "rx_no": (rx_order.get("rx_no") if rx_order else (payload.get("rx_no") or "")),
                    "uhid": (payload.get("uhid") or payload.get("patient_id") or (rx_order.get("uhid") if rx_order else "") or "").strip(),
                    "patient_id": (payload.get("uhid") or payload.get("patient_id") or (rx_order.get("uhid") if rx_order else "") or "").strip(),
                    "patient_name": (payload.get("patient_name") or (rx_order.get("patient_name") if rx_order else "") or "Walk-in Patient").strip(),
                    "doctor_name": (payload.get("doctor_name") or (rx_order.get("doctor_name") if rx_order else "") or "").strip(),
                    "visit_id": (payload.get("visit_id") or "").strip(),
                    "items": resolved_lines,
                    "total_amount": total_amount,
                    "payment_mode": (payload.get("payment_mode") or "Cash").strip(),
                    "dispensed_by": (payload.get("dispensed_by") or "Pharmacist").strip(),
                    "dispensed_at": now_ist_iso(),
                    "idempotency_key": idem_key,
                    "status": "Dispensed",
                    "is_active": True,
                }
                created_dispense = self.create(record)
                for rl in resolved_lines:
                    stock_ledger_repo.record_movement(
                        movement_type="DISPENSE",
                        ref_no=dispense_no,
                        medicine_id=rl["medicine_id"],
                        brand_name=rl["brand_name"],
                        batch_no=rl.get("batch_no", ""),
                        qty_change=-int(rl["qty"]),
                        unit_cost=float(rl["unit_price"]),
                        actor=record["dispensed_by"],
                    )
                if prescription_id and rx_order:
                    prescription_order_repo.apply_dispense(prescription_id, resolved_lines)
                return created_dispense
            except Exception:
                for b_id, old_q in reversed(applied_batches):
                    try:
                        medicine_batch_repo.update(b_id, {"qty_available": old_q})
                    except Exception:
                        pass
                for m_id, prev_patch, _ in reversed(applied):
                    try:
                        store.update(m_id, prev_patch)
                    except Exception:
                        pass
                raise

    def return_dispense(self, dispense_id: str, payload: Dict[str, Any], medicine_store=None, actor: str = "") -> Dict[str, Any]:
        import patients.medicine_storage as med_mod
        store = medicine_store or med_mod.medicine_storage
        with store._lock, self._lock:
            disp = self.get_by_id(dispense_id)
            if not disp:
                raise RecordNotFoundError(f"Dispense '{dispense_id}' not found.")
            if str(disp.get("status") or "") == "Returned":
                raise ValidationError(f"Dispense '{disp.get('dispense_no')}' is already fully returned.")

            req_items = payload.get("items") or disp.get("items") or []
            return_amt = 0.0
            for rl in req_items:
                med_id = str(rl.get("medicine_id") or "")
                qty_ret = int(rl.get("qty") or 0)
                if qty_ret <= 0:
                    continue
                orig_line = next((ol for ol in (disp.get("items") or []) if str(ol.get("medicine_id")) == med_id), None)
                if not orig_line or qty_ret > int(orig_line.get("qty") or 0):
                    raise ValidationError(f"Invalid return quantity for medicine '{med_id}'.")
                unit_p = float(orig_line.get("unit_price") or 0.0)
                return_amt = round(return_amt + unit_p * qty_ret, 2)

                allocs = orig_line.get("batch_allocations") or []
                if allocs:
                    rem = qty_ret
                    for al in allocs:
                        if rem <= 0:
                            break
                        add_q = min(rem, int(al.get("qty") or 0))
                        b_rec = medicine_batch_repo.get_by_id(al["batch_id"])
                        if b_rec:
                            medicine_batch_repo.update(b_rec["id"], {"qty_available": int(b_rec.get("qty_available") or 0) + add_q})
                        rem -= add_q
                    medicine_batch_repo.sync_medicine_master(med_id, store)
                else:
                    med = store.get_by_id(med_id)
                    if med:
                        cur_q = int(med.get("stockQty") or 0)
                        store.update(med_id, {"stockQty": cur_q + qty_ret, "availability": "In Stock"})

                stock_ledger_repo.record_movement(
                    movement_type="PHARMACY_RETURN",
                    ref_no=disp.get("dispense_no", dispense_id),
                    medicine_id=med_id,
                    brand_name=orig_line.get("brand_name", ""),
                    batch_no=orig_line.get("batch_no", ""),
                    qty_change=qty_ret,
                    unit_cost=unit_p,
                    actor=actor or "Pharmacist",
                )

            prev_ret = float(disp.get("return_amount") or 0.0)
            total_ret = round(prev_ret + return_amt, 2)
            new_status = "Returned" if total_ret >= float(disp.get("total_amount") or 0.0) else "Partially Returned"
            return self.update(dispense_id, {
                "return_amount": total_ret,
                "status": new_status,
                "return_reason": (payload.get("reason") or "").strip(),
                "returned_at": now_ist_iso(),
            })


class PrescriptionOrderRepository(BaseJSONRepository):
    """
    Manages Doctor-to-Pharmacy Prescription Orders with line-level partial dispensing,
    unavailable-item tracking, and cancellation lifecycle.
    """
    def __init__(self, file_path: Path = DATA_DIR / "prescriptions.json"):
        super().__init__(file_path, "PrescriptionOrder", "RX", "prescriptions", [])

    def create_order(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        uhid = (payload.get("uhid") or payload.get("patient_id") or "").strip()
        patient_name = (payload.get("patient_name") or "").strip()
        if not uhid and not patient_name:
            raise ValidationError("Patient UHID or name is required to create a prescription.")

        raw_items = payload.get("items") or []
        if not isinstance(raw_items, list) or len(raw_items) == 0:
            raise ValidationError("At least one medicine is required in a prescription.")

        clean_items: List[Dict[str, Any]] = []
        for idx, line in enumerate(raw_items, 1):
            brand = (line.get("brand_name") or line.get("medicine_name") or "").strip()
            med_id = (line.get("medicine_id") or "").strip()
            if not brand and not med_id:
                raise ValidationError(f"Line #{idx}: medicine name or ID is required.")
            try:
                p_qty = int(line.get("prescribed_qty") or line.get("qty") or line.get("quantity") or 0)
            except (ValueError, TypeError):
                raise ValidationError(f"Line #{idx}: invalid prescribed quantity.")
            if p_qty <= 0:
                raise ValidationError(f"Line #{idx}: prescribed quantity must be greater than zero.")
            clean_items.append({
                "line_id": line.get("line_id") or f"LN-{idx:02d}",
                "medicine_id": med_id,
                "brand_name": brand,
                "generic_name": (line.get("generic_name") or "").strip(),
                "dosage": (line.get("dosage") or "").strip(),
                "frequency": (line.get("frequency") or "1-0-1").strip(),
                "duration": (line.get("duration") or "5 Days").strip(),
                "instructions": (line.get("instructions") or "").strip(),
                "prescribed_qty": p_qty,
                "dispensed_qty": 0,
                "status": "Pending",
            })

        with self._lock:
            existing = self.get_all(active_only=False)
            rx_no = f"RX-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            record = {
                "rx_no": rx_no,
                "uhid": uhid,
                "patient_id": uhid,
                "patient_name": patient_name or uhid,
                "doctor_name": (payload.get("doctor_name") or "Consultant Doctor").strip(),
                "visit_id": (payload.get("visit_id") or "").strip(),
                "diagnosis": (payload.get("diagnosis") or "").strip(),
                "notes": (payload.get("notes") or "").strip(),
                "items": clean_items,
                "status": "Pending",
                "is_active": True,
            }
            return self.create(record)

    @staticmethod
    def _recalculate_status(items: List[Dict[str, Any]]) -> str:
        statuses = [str(it.get("status") or "Pending") for it in items]
        if all(s == "Dispensed" for s in statuses):
            return "Dispensed"
        if any(it.get("dispensed_qty", 0) > 0 for it in items) or any(s in ("Dispensed", "Partially Dispensed", "Unavailable") for s in statuses):
            if all(s in ("Dispensed", "Unavailable") for s in statuses) and any(s == "Dispensed" for s in statuses):
                return "Dispensed"
            return "Partially Dispensed"
        return "Pending"

    def apply_dispense(self, rx_id: str, dispensed_lines: List[Dict[str, Any]]) -> Dict[str, Any]:
        with self._lock:
            rx = self.get_by_id(rx_id)
            if not rx:
                raise RecordNotFoundError(f"Prescription '{rx_id}' not found.")
            items = list(rx.get("items") or [])
            for dline in dispensed_lines:
                d_med_id = str(dline.get("medicine_id") or "")
                d_brand = str(dline.get("brand_name") or "").lower()
                d_qty = int(dline.get("qty") or 0)
                for it in items:
                    if (d_med_id and str(it.get("medicine_id")) == d_med_id) or (d_brand and str(it.get("brand_name") or "").lower() == d_brand):
                        new_disp = min(int(it.get("prescribed_qty") or 0), int(it.get("dispensed_qty") or 0) + d_qty)
                        it["dispensed_qty"] = new_disp
                        it["status"] = "Dispensed" if new_disp >= int(it.get("prescribed_qty") or 0) else "Partially Dispensed"
                        break
            next_status = self._recalculate_status(items)
            return self.update(rx_id, {"items": items, "status": next_status})

    def cancel_order(self, rx_id: str, reason: str = "") -> Dict[str, Any]:
        with self._lock:
            rx = self.get_by_id(rx_id)
            if not rx:
                raise RecordNotFoundError(f"Prescription '{rx_id}' not found.")
            if str(rx.get("status") or "") == "Dispensed":
                raise ValidationError("Cannot cancel a fully dispensed prescription.")
            items = list(rx.get("items") or [])
            for it in items:
                if it.get("status") == "Pending":
                    it["status"] = "Cancelled"
            return self.update(rx_id, {"status": "Cancelled", "items": items, "cancel_reason": reason})

    def mark_item_unavailable(self, rx_id: str, line_id: str, reason: str = "") -> Dict[str, Any]:
        with self._lock:
            rx = self.get_by_id(rx_id)
            if not rx:
                raise RecordNotFoundError(f"Prescription '{rx_id}' not found.")
            items = list(rx.get("items") or [])
            matched = False
            for it in items:
                if str(it.get("line_id")) == str(line_id):
                    it["status"] = "Unavailable"
                    if reason:
                        it["unavailable_reason"] = reason
                    matched = True
                    break
            if not matched:
                raise ValidationError(f"Prescription line '{line_id}' not found.")
            next_status = self._recalculate_status(items)
            return self.update(rx_id, {"items": items, "status": next_status})


class SupplierRepository(BaseJSONRepository):
    """Manages Pharmacy & Inventory Suppliers / Vendors."""
    def __init__(self, file_path: Path = DATA_DIR / "suppliers.json"):
        super().__init__(file_path, "Supplier", "SUP", "suppliers", [])


class PurchaseOrderRepository(BaseJSONRepository):
    """Manages Pharmacy Purchase Orders."""
    def __init__(self, file_path: Path = DATA_DIR / "purchase_orders.json"):
        super().__init__(file_path, "PurchaseOrder", "PO", "purchase_orders", [])

    def create_po(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        sup_id = (payload.get("supplier_id") or "").strip()
        sup_name = (payload.get("supplier_name") or "").strip()
        if not sup_id and not sup_name:
            raise ValidationError("Supplier is required for a Purchase Order.")
        items = payload.get("items") or []
        if not isinstance(items, list) or len(items) == 0:
            raise ValidationError("At least one item is required in a Purchase Order.")
        total = round(sum(float(it.get("qty") or 0) * float(it.get("unit_cost") or 0) for it in items), 2)
        with self._lock:
            existing = self.get_all(active_only=False)
            po_no = f"PO-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            return self.create({
                "po_no": po_no,
                "supplier_id": sup_id,
                "supplier_name": sup_name,
                "order_date": payload.get("order_date") or datetime.now(IST).strftime("%Y-%m-%d"),
                "expected_date": payload.get("expected_date") or "",
                "items": items,
                "total_amount": total,
                "status": payload.get("status") or "Approved",
                "is_active": True,
            })


class MedicineBatchRepository(BaseJSONRepository):
    """Manages Batch-Level Pharmacy Stock with Expiry & FEFO Support."""
    def __init__(self, file_path: Path = DATA_DIR / "medicine_batches.json"):
        super().__init__(file_path, "MedicineBatch", "BAT", "batches", [])

    def sync_medicine_master(self, medicine_id: str, medicine_store=None) -> None:
        import patients.medicine_storage as med_mod
        store = medicine_store or med_mod.medicine_storage
        med = store.get_by_id(medicine_id)
        if not med:
            return
        today_str = datetime.now(IST).strftime("%Y-%m-%d")
        batches = [b for b in self.get_all(active_only=True) if str(b.get("medicine_id")) == str(medicine_id)]
        valid_qty = sum(int(b.get("qty_available") or 0) for b in batches if str(b.get("expiry_date") or "9999-12-31") >= today_str)
        reorder_lvl = int(med.get("reorderLevel") or 10)
        avail = "Out of Stock" if valid_qty <= 0 else ("Low Stock" if valid_qty <= reorder_lvl else "In Stock")
        store.update(medicine_id, {"stockQty": valid_qty, "availability": avail})

    def adjust_batch(self, batch_id: str, delta: int, reason: str = "", actor: str = "") -> Dict[str, Any]:
        with self._lock:
            bat = self.get_by_id(batch_id)
            if not bat:
                raise RecordNotFoundError(f"Batch '{batch_id}' not found.")
            cur_q = int(bat.get("qty_available") or 0)
            new_q = cur_q + int(delta)
            if new_q < 0:
                raise ValidationError(f"Adjustment would result in negative stock ({new_q}) for batch {bat.get('batch_no')}.")
            updated = self.update(batch_id, {"qty_available": new_q})
            self.sync_medicine_master(bat["medicine_id"])
            stock_ledger_repo.record_movement(
                movement_type="ADJUSTMENT",
                ref_no=bat.get("batch_no", batch_id),
                medicine_id=bat["medicine_id"],
                brand_name=bat.get("brand_name", ""),
                batch_no=bat.get("batch_no", ""),
                qty_change=int(delta),
                unit_cost=float(bat.get("purchase_price") or 0.0),
                actor=actor or "Pharmacist",
                notes=reason,
            )
            return updated

    def get_alerts(self, medicine_store=None) -> Dict[str, Any]:
        import patients.medicine_storage as med_mod
        from datetime import timedelta
        store = medicine_store or med_mod.medicine_storage
        today = datetime.now(IST).date()
        today_str = today.strftime("%Y-%m-%d")
        soon_str = (today + timedelta(days=90)).strftime("%Y-%m-%d")
        meds = store.get_all()
        low_stock = [m for m in meds if int(m.get("stockQty") or 0) <= int(m.get("reorderLevel") or 10)]
        batches = [b for b in self.get_all(active_only=True) if int(b.get("qty_available") or 0) > 0]
        expired = [b for b in batches if str(b.get("expiry_date") or "9999-12-31") < today_str]
        expiring_soon = [b for b in batches if today_str <= str(b.get("expiry_date") or "9999-12-31") <= soon_str]
        return {"low_stock": low_stock, "expired_batches": expired, "expiring_soon": expiring_soon}


class GoodsReceiptRepository(BaseJSONRepository):
    """Manages Goods Received Notes (GRN) & Purchase Returns."""
    def __init__(self, file_path: Path = DATA_DIR / "grns.json"):
        super().__init__(file_path, "GoodsReceiptNote", "GRN", "grns", [])

    def receive_goods(self, payload: Dict[str, Any], medicine_store=None, actor: str = "") -> Dict[str, Any]:
        import patients.medicine_storage as med_mod
        store = medicine_store or med_mod.medicine_storage
        items = payload.get("items") or []
        if not isinstance(items, list) or len(items) == 0:
            raise ValidationError("At least one received item is required for GRN.")

        with store._lock, self._lock:
            existing = self.get_all(active_only=False)
            grn_no = f"GRN-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            total = 0.0
            created_batches = []
            for idx, line in enumerate(items, 1):
                med_id = (line.get("medicine_id") or "").strip()
                med = store.get_by_id(med_id) if med_id else None
                if not med:
                    raise ValidationError(f"Line #{idx}: valid medicine_id is required.")
                qty = int(line.get("qty") or 0)
                if qty <= 0:
                    raise ValidationError(f"Line #{idx}: received qty must be > 0.")
                batch_no = (line.get("batch_no") or "").strip()
                expiry = (line.get("expiry_date") or "").strip()
                if not batch_no or not expiry:
                    raise ValidationError(f"Line #{idx}: batch_no and expiry_date are required.")
                p_price = float(line.get("purchase_price") or med.get("purchasePrice") or 0.0)
                s_price = float(line.get("selling_price") or med.get("sellingPrice") or 0.0)
                total = round(total + p_price * qty, 2)

                bat = medicine_batch_repo.create({
                    "medicine_id": med_id,
                    "brand_name": med.get("brandName", ""),
                    "batch_no": batch_no,
                    "expiry_date": expiry,
                    "purchase_price": p_price,
                    "selling_price": s_price,
                    "qty_available": qty,
                    "supplier_id": (payload.get("supplier_id") or "").strip(),
                    "grn_no": grn_no,
                    "is_active": True,
                })
                created_batches.append(bat["id"])
                medicine_batch_repo.sync_medicine_master(med_id, store)
                stock_ledger_repo.record_movement(
                    movement_type="INWARD",
                    ref_no=grn_no,
                    medicine_id=med_id,
                    brand_name=med.get("brandName", ""),
                    batch_no=batch_no,
                    qty_change=qty,
                    unit_cost=p_price,
                    actor=actor or "Pharmacist",
                )

            po_id = (payload.get("po_id") or "").strip()
            if po_id:
                try:
                    purchase_order_repo.update(po_id, {"status": "Received"})
                except Exception:
                    pass

            return self.create({
                "grn_no": grn_no,
                "po_id": po_id,
                "supplier_id": (payload.get("supplier_id") or "").strip(),
                "supplier_name": (payload.get("supplier_name") or "").strip(),
                "invoice_no": (payload.get("invoice_no") or "").strip(),
                "received_date": payload.get("received_date") or datetime.now(IST).strftime("%Y-%m-%d"),
                "items": items,
                "batch_ids": created_batches,
                "total_amount": total,
                "status": "Received",
                "is_active": True,
            })

    def purchase_return(self, grn_id: str, payload: Dict[str, Any], medicine_store=None, actor: str = "") -> Dict[str, Any]:
        import patients.medicine_storage as med_mod
        store = medicine_store or med_mod.medicine_storage
        with store._lock, self._lock:
            grn = self.get_by_id(grn_id)
            if not grn:
                raise RecordNotFoundError(f"GRN '{grn_id}' not found.")
            ret_items = payload.get("items") or []
            if not ret_items:
                raise ValidationError("At least one return item is required.")
            for rl in ret_items:
                batch_id = rl.get("batch_id")
                qty = int(rl.get("qty") or 0)
                if not batch_id or qty <= 0:
                    raise ValidationError("Valid batch_id and positive qty required for purchase return.")
                medicine_batch_repo.adjust_batch(batch_id, -qty, reason=payload.get("reason", "Purchase Return"), actor=actor)
            return self.update(grn_id, {"status": "Returned / Adjusted", "return_reason": payload.get("reason", "")})


class StockLedgerRepository(BaseJSONRepository):
    """Immutable Pharmacy & Inventory Stock Movement Ledger."""
    def __init__(self, file_path: Path = DATA_DIR / "stock_ledger.json"):
        super().__init__(file_path, "StockLedger", "SLG", "ledger", [])

    def record_movement(
        self,
        movement_type: str,
        ref_no: str,
        medicine_id: str,
        brand_name: str,
        batch_no: str,
        qty_change: int,
        unit_cost: float = 0.0,
        actor: str = "",
        notes: str = "",
    ) -> Dict[str, Any]:
        return self.create({
            "movement_type": movement_type,
            "ref_no": ref_no,
            "medicine_id": medicine_id,
            "brand_name": brand_name,
            "batch_no": batch_no,
            "qty_change": qty_change,
            "unit_cost": unit_cost,
            "actor": actor,
            "notes": notes,
            "timestamp": now_ist_iso(),
            "is_active": True,
        })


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
        record["settled_amount"] = round(float(payload.get("settled_amount") or 0.0), 2)
        record["deduction_amount"] = round(float(payload.get("deduction_amount") or 0.0), 2)
        record.setdefault("claim_date", datetime.now(IST).strftime("%Y-%m-%d"))
        record.setdefault("status", "Pre-Auth Requested")
        record.setdefault("is_active", True)
        return self.create(record)

    def process_claim_action(self, claim_id: str, action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        existing = self.get_by_id(claim_id)
        if not existing:
            raise RecordNotFoundError(f"TPA Claim '{claim_id}' not found.")
        act = action.strip().lower()
        now_str = datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S")
        claimed = float(existing.get("claimed_amount") or 0.0)
        cur_status = str(existing.get("status") or "Pre-Auth Requested")

        if act == "approve-preauth":
            if cur_status in ("Settled", "Rejected"):
                raise ValidationError(f"Cannot approve pre-auth for a {cur_status} claim.")
            try:
                approved = round(float(payload.get("approved_amount") if payload.get("approved_amount") is not None else claimed), 2)
            except (ValueError, TypeError):
                raise ValidationError("Approved amount must be a valid number.")
            if approved <= 0 or approved > claimed:
                raise ValidationError("Approved amount must be > 0 and <= claimed amount.")
            return self.update(claim_id, {
                "status": "Pre-Auth Approved",
                "approved_amount": approved,
                "pre_auth_number": str(payload.get("pre_auth_number") or existing.get("pre_auth_number") or f"PA-{claim_id}"),
                "approved_at": now_str,
                "remarks": str(payload.get("remarks") or existing.get("remarks") or ""),
            })

        if act == "submit-claim":
            if cur_status in ("Settled", "Rejected"):
                raise ValidationError(f"Cannot submit a {cur_status} claim.")
            return self.update(claim_id, {
                "status": "Claim Submitted",
                "tpa_reference": str(payload.get("tpa_reference") or existing.get("tpa_reference") or f"REF-{claim_id}"),
                "submitted_at": now_str,
                "remarks": str(payload.get("remarks") or existing.get("remarks") or ""),
            })

        if act == "settle":
            if cur_status == "Rejected":
                raise ValidationError("Cannot settle a rejected TPA claim.")
            default_settle = float(existing.get("approved_amount") or 0.0) or claimed
            try:
                settled = round(float(payload.get("settled_amount") if payload.get("settled_amount") is not None else default_settle), 2)
            except (ValueError, TypeError):
                raise ValidationError("Settled amount must be a valid number.")
            if settled <= 0 or settled > claimed:
                raise ValidationError("Settled amount must be > 0 and <= claimed amount.")
            deduction = round(max(0.0, claimed - settled), 2)
            return self.update(claim_id, {
                "status": "Settled",
                "settled_amount": settled,
                "deduction_amount": deduction,
                "approved_amount": max(float(existing.get("approved_amount") or 0.0), settled),
                "settlement_ref": str(payload.get("settlement_ref") or f"STL-{claim_id}"),
                "settled_at": now_str,
                "remarks": str(payload.get("remarks") or existing.get("remarks") or ""),
            })

        if act == "reject":
            if cur_status == "Settled":
                raise ValidationError("Cannot reject an already settled claim.")
            reason = str(payload.get("remarks") or payload.get("reason") or "").strip()
            if not reason:
                raise ValidationError("Rejection reason/remarks is required.")
            return self.update(claim_id, {
                "status": "Rejected",
                "approved_amount": 0.0,
                "settled_amount": 0.0,
                "rejected_at": now_str,
                "remarks": reason,
            })

        raise ValidationError(f"Unsupported TPA claim action '{action}'.")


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


class EmergencyVisitRepository(BaseJSONRepository):
    """Manages Emergency Department (ER) intake, anonymous reg, triage, and disposition."""
    def __init__(self, file_path: Path = DATA_DIR / "emergency_visits.json"):
        super().__init__(file_path, "EmergencyVisit", "ER", "emergency_visits", [])

    def register_er(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        is_anon = bool(payload.get("is_anonymous", False))
        p_name = (payload.get("patient_name") or "").strip()
        if not p_name:
            p_name = "Unknown Emergency Patient" if is_anon else ""
        if not p_name:
            raise ValidationError("Patient name is required (or mark as anonymous emergency).")

        with self._lock:
            existing = self.get_all(active_only=False)
            er_no = f"ER-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            uhid = (payload.get("uhid") or payload.get("patient_id") or f"ER-TEMP-{len(existing) + 1:04d}").strip()
            return self.create({
                "er_no": er_no,
                "uhid": uhid,
                "patient_id": uhid,
                "patient_name": p_name,
                "is_anonymous": is_anon,
                "age": payload.get("age", ""),
                "gender": payload.get("gender", "Unknown" if is_anon else "Male"),
                "triage_level": payload.get("triage_level") or "Yellow - Urgent",
                "chief_complaint": (payload.get("chief_complaint") or "").strip(),
                "vitals": payload.get("vitals") or {},
                "doctor_assessment": (payload.get("doctor_assessment") or "").strip(),
                "orders": payload.get("orders") or [],
                "outcome": "In-ER",
                "status": "Active",
                "arrived_at": now_ist_iso(),
                "is_active": True,
            })

    def transition_er(self, er_id: str, action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        with self._lock:
            er = self.get_by_id(er_id)
            if not er:
                raise RecordNotFoundError(f"EmergencyVisit '{er_id}' not found.")
            if action == "transfer-ipd":
                bed_no = (payload.get("bed_number") or "").strip()
                adm = admission_repo.admit_patient({
                    "uhid": er.get("uhid"),
                    "patient_id": er.get("uhid"),
                    "patient_name": er.get("patient_name"),
                    "bed_number": bed_no,
                    "provisional_diagnosis": payload.get("diagnosis") or er.get("chief_complaint") or "ER Transfer",
                    "admitting_doctor": payload.get("doctor_name") or "Emergency Physician",
                })
                return self.update(er_id, {
                    "outcome": "Admitted",
                    "status": "Closed",
                    "admission_id": adm["id"],
                    "ipd_no": adm.get("ipd_no"),
                    "closed_at": now_ist_iso(),
                })
            elif action in ("discharge", "refer", "lama", "deceased"):
                outcome_map = {"discharge": "Discharged", "refer": "Referred", "lama": "LAMA", "deceased": "Deceased"}
                return self.update(er_id, {
                    "outcome": outcome_map[action],
                    "status": "Closed",
                    "discharge_notes": payload.get("notes", ""),
                    "referred_to": payload.get("referred_to", ""),
                    "closed_at": now_ist_iso(),
                })
            raise ValidationError(f"Unsupported ER action '{action}'.")


class RadiologyOrderRepository(BaseJSONRepository):
    """Manages X-Ray, Ultrasound, CT, and MRI orders, scheduling, and reports."""
    def __init__(self, file_path: Path = DATA_DIR / "radiology_orders.json"):
        super().__init__(file_path, "RadiologyOrder", "RAD", "radiology_orders", [])

    def create_rad_order(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        modality = (payload.get("modality") or "X-Ray").strip()
        study = (payload.get("study_name") or "").strip()
        if not study:
            raise ValidationError("Study / scan name is required.")
        with self._lock:
            existing = self.get_all(active_only=False)
            rad_no = f"RAD-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            return self.create({
                "rad_no": rad_no,
                "uhid": (payload.get("uhid") or payload.get("patient_id") or "").strip(),
                "patient_id": (payload.get("uhid") or payload.get("patient_id") or "").strip(),
                "patient_name": (payload.get("patient_name") or "").strip(),
                "modality": modality,
                "study_name": study,
                "scheduled_date": payload.get("scheduled_date") or datetime.now(IST).strftime("%Y-%m-%d"),
                "scheduled_time": payload.get("scheduled_time") or "",
                "referring_doctor": (payload.get("referring_doctor") or "").strip(),
                "findings": (payload.get("findings") or "").strip(),
                "impression": (payload.get("impression") or "").strip(),
                "attachment_ref": (payload.get("attachment_ref") or "").strip(),
                "status": payload.get("status") or "Ordered",
                "is_active": True,
            })


class SubStoreRepository(BaseJSONRepository):
    """Manages Department Sub-Stores and Stock Balances."""
    def __init__(self, file_path: Path = DATA_DIR / "substores.json"):
        seed = [
            {"id": "SUB-000001", "code": "ICU-STR", "name": "ICU Sub-Store", "department": "ICU", "stock": {}, "is_active": True},
            {"id": "SUB-000002", "code": "OT-STR", "name": "OT Sub-Store", "department": "Operation Theatre", "stock": {}, "is_active": True},
            {"id": "SUB-000003", "code": "ER-STR", "name": "Emergency Sub-Store", "department": "Emergency", "stock": {}, "is_active": True},
        ]
        super().__init__(file_path, "SubStore", "SUB", "substores", seed)


class StockTransferRepository(BaseJSONRepository):
    """Manages Main Store -> Sub-Store Requisitions, Dispatches, and Receipts."""
    def __init__(self, file_path: Path = DATA_DIR / "stock_transfers.json"):
        super().__init__(file_path, "StockTransfer", "TRF", "transfers", [])

    def create_request(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        sub_id = (payload.get("substore_id") or "").strip()
        items = payload.get("items") or []
        if not sub_id or not items:
            raise ValidationError("Sub-store ID and at least one item are required.")
        sub = substore_repo.get_by_id(sub_id)
        if not sub:
            raise RecordNotFoundError(f"SubStore '{sub_id}' not found.")
        with self._lock:
            existing = self.get_all(active_only=False)
            trf_no = f"TRF-{datetime.now(IST).strftime('%Y%m%d')}-{len(existing) + 1:04d}"
            return self.create({
                "trf_no": trf_no,
                "substore_id": sub_id,
                "substore_name": sub.get("name", ""),
                "items": items,
                "status": "Requested",
                "requested_at": now_ist_iso(),
                "is_active": True,
            })

    def transition_transfer(self, trf_id: str, action: str, actor: str = "") -> Dict[str, Any]:
        import patients.medicine_storage as med_mod
        store = med_mod.medicine_storage
        with store._lock, self._lock:
            trf = self.get_by_id(trf_id)
            if not trf:
                raise RecordNotFoundError(f"StockTransfer '{trf_id}' not found.")
            if action == "dispatch":
                if trf.get("status") != "Requested":
                    raise ValidationError(f"Transfer must be 'Requested' before dispatch (current: {trf.get('status')}).")
                for line in (trf.get("items") or []):
                    med_id = str(line.get("medicine_id") or "")
                    qty = int(line.get("qty") or 0)
                    if qty <= 0:
                        continue
                    med = store.get_by_id(med_id)
                    if not med:
                        raise ValidationError(f"Medicine '{med_id}' not found.")
                    cur = int(med.get("stockQty") or 0)
                    if cur < qty:
                        raise ValidationError(f"Insufficient main stock for {med.get('brandName')}: {cur} < {qty}.")
                    store.update(med_id, {"stockQty": cur - qty})
                    stock_ledger_repo.record_movement(
                        movement_type="SUBSTORE_DISPATCH",
                        ref_no=trf.get("trf_no", trf_id),
                        medicine_id=med_id,
                        brand_name=med.get("brandName", ""),
                        batch_no="",
                        qty_change=-qty,
                        actor=actor or "Storekeeper",
                    )
                return self.update(trf_id, {"status": "Dispatched", "dispatched_at": now_ist_iso()})
            elif action == "receive":
                if trf.get("status") != "Dispatched":
                    raise ValidationError(f"Transfer must be 'Dispatched' before receive (current: {trf.get('status')}).")
                sub = substore_repo.get_by_id(trf["substore_id"])
                if sub:
                    stk = dict(sub.get("stock") or {})
                    for line in (trf.get("items") or []):
                        key = str(line.get("brand_name") or line.get("medicine_id"))
                        stk[key] = int(stk.get(key) or 0) + int(line.get("qty") or 0)
                    substore_repo.update(sub["id"], {"stock": stk})
                return self.update(trf_id, {"status": "Received", "received_at": now_ist_iso()})
            raise ValidationError(f"Unsupported transfer action '{action}'.")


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
lab_test_repo = LabTestMasterRepository()
investigation_repo = InvestigationRepository()
certificate_repo = CertificateRepository()
opd_charge_repo = OPDChargeRepository()
opd_profile_repo = OPDProfileRepository()
visit_header_repo = VisitProcedureHeaderRepository()
appointment_repo = AppointmentRepository()
pharmacy_dispense_repo = PharmacyDispenseRepository()
prescription_order_repo = PrescriptionOrderRepository()
supplier_repo = SupplierRepository()
purchase_order_repo = PurchaseOrderRepository()
medicine_batch_repo = MedicineBatchRepository()
grn_repo = GoodsReceiptRepository()
stock_ledger_repo = StockLedgerRepository()
nursing_task_repo = NursingTaskRepository()
refund_repo = RefundRequestRepository()
expense_repo = ExpenseRepository()
cashier_closing_repo = CashierClosingRepository()
tpa_claim_repo = TPAClaimRepository()
branch_repo = BranchRepository()
blood_bank_repo = BloodBankRepository()
emergency_repo = EmergencyVisitRepository()
radiology_repo = RadiologyOrderRepository()
class DutyRosterRepository(BaseJSONRepository):
    """Manages Doctor & Staff Duty Roster, Shifts, and Attendance."""
    VALID_SHIFTS = ("Morning", "Evening", "Night", "On-Call")
    VALID_ATTENDANCE = ("Scheduled", "Present", "On Leave", "Absent", "Completed")

    def __init__(self, file_path: Path = DATA_DIR / "duty_roster.json"):
        super().__init__(file_path, "DutyRoster", "RST", "rosters", [])

    def schedule_shift(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        staff_name = str(payload.get("staff_name") or "").strip()
        department = str(payload.get("department") or "").strip()
        duty_date = str(payload.get("duty_date") or datetime.now(IST).strftime("%Y-%m-%d"))[:10]
        shift = str(payload.get("shift") or "Morning").strip()
        if not staff_name:
            raise ValidationError("Doctor / Staff name is required.")
        if shift not in self.VALID_SHIFTS:
            raise ValidationError(f"Invalid shift '{shift}'. Allowed: {', '.join(self.VALID_SHIFTS)}")

        for rec in self.get_all(active_only=True):
            if (
                str(rec.get("staff_name") or "").strip().lower() == staff_name.lower()
                and str(rec.get("duty_date") or "")[:10] == duty_date
                and str(rec.get("shift") or "") == shift
            ):
                raise ValidationError(f"{staff_name} is already scheduled for {shift} shift on {duty_date}.")

        record = dict(payload)
        record["staff_name"] = staff_name
        record["staff_role"] = str(payload.get("staff_role") or "Doctor").strip()
        record["department"] = department or "General"
        record["duty_date"] = duty_date
        record["shift"] = shift
        record["ward_or_room"] = str(payload.get("ward_or_room") or "").strip()
        record["attendance_status"] = "Scheduled"
        record.setdefault("is_active", True)
        return self.create(record)

    def mark_attendance(self, roster_id: str, attendance_status: str, notes: str = "") -> Dict[str, Any]:
        rec = self.get_by_id(roster_id)
        if not rec:
            raise RecordNotFoundError(f"DutyRoster '{roster_id}' not found.")
        st = str(attendance_status or "").strip()
        if st not in self.VALID_ATTENDANCE:
            raise ValidationError(f"Invalid attendance status '{st}'.")
        return self.update(roster_id, {
            "attendance_status": st,
            "attendance_notes": notes,
            "marked_at": now_ist_iso(),
        })


class NotificationRepository(BaseJSONRepository):
    """Manages Hospital Announcements & Persistent Staff Notifications."""
    def __init__(self, file_path: Path = DATA_DIR / "notifications.json"):
        super().__init__(file_path, "Notification", "NTF", "notifications", [])

    def post_notification(self, payload: Dict[str, Any], author: str = "") -> Dict[str, Any]:
        title = str(payload.get("title") or "").strip()
        message = str(payload.get("message") or "").strip()
        if not title or not message:
            raise ValidationError("Notification title and message are required.")
        record = {
            "title": title,
            "message": message,
            "severity": str(payload.get("severity") or "info").lower(),
            "target_role": str(payload.get("target_role") or "all").strip(),
            "posted_by": author or str(payload.get("posted_by") or "System"),
            "read_by": [],
            "is_active": True,
        }
        return self.create(record)

    def mark_read(self, notif_id: str, username: str) -> Dict[str, Any]:
        rec = self.get_by_id(notif_id)
        if not rec:
            raise RecordNotFoundError(f"Notification '{notif_id}' not found.")
        read_by = list(rec.get("read_by") or [])
        if username and username not in read_by:
            read_by.append(username)
        return self.update(notif_id, {"read_by": read_by})


substore_repo = SubStoreRepository()
stock_transfer_repo = StockTransferRepository()
duty_roster_repo = DutyRosterRepository()
notification_repo = NotificationRepository()
