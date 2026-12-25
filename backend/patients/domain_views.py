"""
REST API Views for Hospital EMR Domain Entities.
Exposes fully typed CRUD and workflow endpoints backed by BaseJSONRepository.
Supports sorting, filtering, searching, foreign key validation, and atomic JSON transactions.
"""

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from .repositories import (
    department_repo,
    room_type_repo,
    bed_repo,
    operation_group_repo,
    insurance_repo,
    visiting_type_repo,
    short_form_repo,
    advice_repo,
    contact_repo,
    prescription_template_repo,
    patient_visit_repo,
    admission_repo,
    discharge_repo,
    deposit_repo,
    dr_visit_procedure_repo,
    ot_repo,
    lab_test_repo,
    investigation_repo,
    certificate_repo,
    opd_charge_repo,
    opd_profile_repo,
    visit_header_repo,
    appointment_repo,
    pharmacy_dispense_repo,
    prescription_order_repo,
    supplier_repo,
    purchase_order_repo,
    medicine_batch_repo,
    grn_repo,
    stock_ledger_repo,
    nursing_task_repo,
    refund_repo,
    expense_repo,
    cashier_closing_repo,
    tpa_claim_repo,
    branch_repo,
    blood_bank_repo,
    emergency_repo,
    radiology_repo,
    substore_repo,
    stock_transfer_repo,
    duty_roster_repo,
    notification_repo,
    now_ist_iso,
    RepositoryError,
    RecordNotFoundError,
    ValidationError,
)


def _audit_domain_mutation(request, action: str, module: str, record_id: str = "", details: str = ""):
    try:
        from .auth_views import log_audit_event
        u = getattr(request, "user", None)
        log_audit_event(
            getattr(u, "id", "system"),
            getattr(u, "username", "system"),
            getattr(u, "role_id", "system"),
            action,
            module,
            record_id=str(record_id or ""),
            success=True,
            details=details,
        )
    except Exception:
        pass


class GenericRepositoryListCreateView(APIView):
    """Reusable generic view for listing and creating domain records."""
    repo = None
    entity_plural = "items"

    def get(self, request):
        try:
            search = request.query_params.get("search", None)
            active_only = request.query_params.get("active", "false").lower() in ("true", "1")
            
            # Extract query params as filters
            filters = {}
            for k, v in request.query_params.items():
                if k not in ("search", "active", "format"):
                    filters[k] = v

            if search:
                items = self.repo.search(search)
                if filters:
                    items = [it for it in items if all(str(it.get(fk) or "").lower() == str(fv).lower() for fk, fv in filters.items())]
            elif filters:
                items = self.repo.filter(**filters)
            else:
                items = self.repo.get_all(active_only=active_only)

            return Response({
                "success": True,
                "count": len(items),
                self.entity_plural: items,
            }, status=status.HTTP_200_OK)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        if not isinstance(request.data, dict):
            return Response({"success": False, "error": "Invalid request body; JSON object expected."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            created = self.repo.create(request.data)
            _audit_domain_mutation(
                request,
                f"CREATE_{self.repo.entity_name.upper()}",
                self.repo.entity_name,
                created.get("id", ""),
                f"Created {self.repo.entity_name}",
            )
            return Response({
                "success": True,
                "message": f"{self.repo.entity_name} created successfully.",
                "item": created,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class GenericRepositoryDetailView(APIView):
    """Reusable generic view for viewing, updating, and deleting domain records."""
    repo = None

    def get(self, request, pk):
        item = self.repo.get_by_id(pk)
        if not item:
            return Response({"success": False, "error": f"{self.repo.entity_name} '{pk}' not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response({"success": True, "item": item}, status=status.HTTP_200_OK)

    def put(self, request, pk):
        try:
            updated = self.repo.update(pk, request.data)
            _audit_domain_mutation(
                request,
                f"UPDATE_{self.repo.entity_name.upper()}",
                self.repo.entity_name,
                pk,
                f"Updated {self.repo.entity_name}",
            )
            return Response({
                "success": True,
                "message": f"{self.repo.entity_name} updated successfully.",
                "item": updated,
            }, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def patch(self, request, pk):
        return self.put(request, pk)

    def delete(self, request, pk):
        hard = request.query_params.get("hard", "false").lower() in ("true", "1")
        try:
            self.repo.delete(pk, hard=hard)
            _audit_domain_mutation(
                request,
                f"DELETE_{self.repo.entity_name.upper()}",
                self.repo.entity_name,
                pk,
                f"Deleted {self.repo.entity_name} (hard={hard})",
            )
            return Response({
                "success": True,
                "message": f"{self.repo.entity_name} '{pk}' deleted successfully.",
            }, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Concrete Master Views
class DepartmentListCreateView(GenericRepositoryListCreateView):
    repo = department_repo
    entity_plural = "departments"

class DepartmentDetailView(GenericRepositoryDetailView):
    repo = department_repo

class RoomTypeListCreateView(GenericRepositoryListCreateView):
    repo = room_type_repo
    entity_plural = "room_types"

class RoomTypeDetailView(GenericRepositoryDetailView):
    repo = room_type_repo

class BedListCreateView(GenericRepositoryListCreateView):
    repo = bed_repo
    entity_plural = "beds"

class BedDetailView(GenericRepositoryDetailView):
    repo = bed_repo

class BedAllocateView(APIView):
    def post(self, request, bed_number):
        admission_id = request.data.get("admission_id", "")
        patient_id = request.data.get("patient_id", "")
        allocated = bed_repo.allocate_bed(bed_number, admission_id, patient_id)
        if not allocated:
            return Response({"success": False, "error": f"Bed '{bed_number}' not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response({"success": True, "message": f"Bed {bed_number} allocated.", "bed": allocated}, status=status.HTTP_200_OK)

class BedReleaseView(APIView):
    def post(self, request, bed_number):
        released = bed_repo.release_bed(bed_number)
        if not released:
            return Response({"success": False, "error": f"Bed '{bed_number}' not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response({"success": True, "message": f"Bed {bed_number} released.", "bed": released}, status=status.HTTP_200_OK)

class OperationGroupListCreateView(GenericRepositoryListCreateView):
    repo = operation_group_repo
    entity_plural = "operation_groups"

class OperationGroupDetailView(GenericRepositoryDetailView):
    repo = operation_group_repo

class InsuranceCompanyListCreateView(GenericRepositoryListCreateView):
    repo = insurance_repo
    entity_plural = "insurance_companies"

class InsuranceCompanyDetailView(GenericRepositoryDetailView):
    repo = insurance_repo

class VisitingTypeListCreateView(GenericRepositoryListCreateView):
    repo = visiting_type_repo
    entity_plural = "visiting_types"

class VisitingTypeDetailView(GenericRepositoryDetailView):
    repo = visiting_type_repo

class ShortFormListCreateView(GenericRepositoryListCreateView):
    repo = short_form_repo
    entity_plural = "short_forms"

class ShortFormDetailView(GenericRepositoryDetailView):
    repo = short_form_repo

class AdviceListCreateView(GenericRepositoryListCreateView):
    repo = advice_repo
    entity_plural = "advices"

class AdviceDetailView(GenericRepositoryDetailView):
    repo = advice_repo

class ContactListCreateView(GenericRepositoryListCreateView):
    repo = contact_repo
    entity_plural = "contacts"

class ContactDetailView(GenericRepositoryDetailView):
    repo = contact_repo

class PrescriptionTemplateListCreateView(GenericRepositoryListCreateView):
    repo = prescription_template_repo
    entity_plural = "templates"

class PrescriptionTemplateDetailView(GenericRepositoryDetailView):
    repo = prescription_template_repo


# Inpatient / Hospital Views
class AdmissionListCreateView(GenericRepositoryListCreateView):
    repo = admission_repo
    entity_plural = "admissions"

    def post(self, request):
        try:
            admission = admission_repo.admit_patient(request.data)
            return Response({
                "success": True,
                "message": f"Patient admitted successfully with IPD #{admission.get('ipd_no')}.",
                "admission": admission,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AdmissionDetailView(GenericRepositoryDetailView):
    repo = admission_repo


class AdmissionTransferBedView(APIView):
    def post(self, request, pk):
        try:
            new_bed = (request.data or {}).get("bed_number", "")
            reason = (request.data or {}).get("reason", "")
            updated = admission_repo.transfer_bed(pk, new_bed, reason=reason)
            _audit_domain_mutation(request, "TRANSFER_BED", "Admission", pk, f"Transferred to {new_bed}")
            return Response({"success": True, "admission": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class AdmissionRunningBillView(APIView):
    def get(self, request, pk):
        try:
            summary = admission_repo.get_running_bill(pk)
            return Response({"success": True, "running_bill": summary}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)

class DischargeListCreateView(GenericRepositoryListCreateView):
    repo = discharge_repo
    entity_plural = "discharges"

    def post(self, request):
        try:
            discharge = discharge_repo.process_discharge(request.data)
            return Response({
                "success": True,
                "message": f"Discharge card #{discharge.get('discharge_no')} processed and bed vacated.",
                "discharge": discharge,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class DischargeDetailView(GenericRepositoryDetailView):
    repo = discharge_repo

class DepositListCreateView(GenericRepositoryListCreateView):
    repo = deposit_repo
    entity_plural = "deposits"

class DepositDetailView(GenericRepositoryDetailView):
    repo = deposit_repo

class DrVisitProcedureListCreateView(GenericRepositoryListCreateView):
    repo = dr_visit_procedure_repo
    entity_plural = "entries"

class DrVisitProcedureDetailView(GenericRepositoryDetailView):
    repo = dr_visit_procedure_repo

class OtEntryListCreateView(GenericRepositoryListCreateView):
    repo = ot_repo
    entity_plural = "entries"

    def post(self, request):
        try:
            rec = self.repo.schedule_or_log(request.data or {})
            _audit_domain_mutation(request, "OtEntry", "CREATE", rec.get("id", ""), f"OT logged/scheduled {rec.get('ot_no', '')}")
            return Response({"success": True, "item": rec, "entry": rec}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class OtEntryDetailView(GenericRepositoryDetailView):
    repo = ot_repo

    def put(self, request, pk):
        try:
            rec = self.repo.update_ot_entry(pk, request.data or {})
            _audit_domain_mutation(request, "OtEntry", "UPDATE", pk, f"Updated OT record {rec.get('ot_no', pk)}")
            return Response({"success": True, "item": rec, "entry": rec})
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class OtEntryActionView(APIView):
    """POST /api/ot-entries/<pk>/<action>/ -> pre-op-check, start, complete, cancel"""

    def post(self, request, pk, action):
        try:
            rec = ot_repo.perform_action(pk, action, request.data or {})
            _audit_domain_mutation(request, "OtEntry", f"OT_{action.upper()}", pk, f"OT {action}: {rec.get('status')}")
            return Response({"success": True, "item": rec, "entry": rec})
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class LabTestListCreateView(GenericRepositoryListCreateView):
    repo = lab_test_repo
    entity_plural = "lab_tests"


class LabTestDetailView(GenericRepositoryDetailView):
    repo = lab_test_repo


class InvestigationListCreateView(GenericRepositoryListCreateView):
    repo = investigation_repo
    entity_plural = "investigations"

    def post(self, request):
        try:
            payload = dict(request.data or {})
            tests = payload.get("tests")
            if isinstance(tests, list) and len(tests) > 0:
                created_list = []
                for t in tests:
                    sub = dict(payload)
                    sub.pop("tests", None)
                    if isinstance(t, dict):
                        sub.update(t)
                    else:
                        sub["test_name"] = str(t)
                    created_list.append(self.repo.create_order(sub))
                _audit_domain_mutation(request, "CREATE_INVESTIGATION_BATCH", "Investigation", created_list[0]["id"], f"Ordered {len(created_list)} tests")
                return Response({"success": True, "investigations": created_list, "item": created_list[0]}, status=status.HTTP_201_CREATED)

            created = self.repo.create_order(payload)
            _audit_domain_mutation(request, "CREATE_INVESTIGATION", "Investigation", created.get("id", ""), f"Ordered {created.get('test_name')}")
            return Response({"success": True, "investigation": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class InvestigationDetailView(GenericRepositoryDetailView):
    repo = investigation_repo


class InvestigationActionView(APIView):
    repo = investigation_repo

    def post(self, request, pk, action):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            if action == "collect-sample":
                updated = self.repo.collect_sample(pk, collector=actor_name)
            elif action == "enter-results":
                updated = self.repo.enter_results(pk, request.data or {}, actor_name=actor_name)
            elif action == "doctor-review":
                updated = self.repo.mark_doctor_reviewed(pk, doctor_name=actor_name)
            else:
                return Response({"success": False, "error": f"Unknown investigation action '{action}'."}, status=status.HTTP_400_BAD_REQUEST)
            _audit_domain_mutation(request, f"INV_{action.upper()}", "Investigation", pk, updated.get("sample_status", ""))
            return Response({"success": True, "investigation": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

class CertificateListCreateView(GenericRepositoryListCreateView):
    repo = certificate_repo
    entity_plural = "certificates"

class CertificateDetailView(GenericRepositoryDetailView):
    repo = certificate_repo


class OPDChargeListCreateView(GenericRepositoryListCreateView):
    repo = opd_charge_repo
    entity_plural = "charges"


class OPDChargeDetailView(GenericRepositoryDetailView):
    repo = opd_charge_repo


class OPDProfileListCreateView(GenericRepositoryListCreateView):
    repo = opd_profile_repo
    entity_plural = "profiles"


class OPDProfileDetailView(GenericRepositoryDetailView):
    repo = opd_profile_repo


class VisitProcedureHeaderListCreateView(GenericRepositoryListCreateView):
    repo = visit_header_repo
    entity_plural = "headers"


class VisitProcedureHeaderDetailView(GenericRepositoryDetailView):
    repo = visit_header_repo


# Patient Longitudinal Visits View
class PatientVisitsView(APIView):
    """
    GET /api/patients/<uhid>/visits/ - Get all visits for patient
    POST /api/patients/<uhid>/visits/ - Create a new visit for returning patient
    """

    def get(self, request, patient_id):
        visits = patient_visit_repo.get_visits_for_patient(patient_id)
        return Response({
            "success": True,
            "patient_id": patient_id,
            "count": len(visits),
            "visits": visits,
        }, status=status.HTTP_200_OK)

    def post(self, request, patient_id):
        doctor = request.data.get("doctor", "Dr. Nilesh Mahale")
        patient_name = request.data.get("patient_name", "")
        visit_type = request.data.get("visit_type", "Follow-up")
        complaint = request.data.get("chief_complaint", "")
        vitals = request.data.get("vitals", {})

        try:
            visit = patient_visit_repo.create_next_visit(
                uhid=patient_id,
                patient_name=patient_name,
                doctor=doctor,
                visit_type=visit_type,
                complaint=complaint,
                vitals=vitals,
            )
            return Response({
                "success": True,
                "message": f"Visit #{visit.get('visit_no')} recorded for patient {patient_id}.",
                "visit": visit,
            }, status=status.HTTP_201_CREATED)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AppointmentListCreateView(GenericRepositoryListCreateView):
    repo = appointment_repo
    entity_plural = "appointments"

    def post(self, request):
        try:
            appt = self.repo.book_appointment(request.data)
            return Response({
                "success": True,
                "message": f"Appointment scheduled with Token {appt.get('token_no')}.",
                "appointment": appt,
                "item": appt,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AppointmentDetailView(GenericRepositoryDetailView):
    repo = appointment_repo


class PrescriptionOrderListCreateView(GenericRepositoryListCreateView):
    repo = prescription_order_repo
    entity_plural = "prescriptions"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            payload = dict(request.data or {})
            if actor and getattr(actor, "is_authenticated", False) and not payload.get("doctor_name"):
                payload["doctor_name"] = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            created = self.repo.create_order(payload)
            _audit_domain_mutation(
                request,
                "CREATE_PRESCRIPTIONORDER",
                "PrescriptionOrder",
                created.get("id", ""),
                f"Created Rx {created.get('rx_no')} for {created.get('uhid')}",
            )
            return Response({
                "success": True,
                "message": f"Prescription {created.get('rx_no')} sent to Pharmacy Queue.",
                "prescription": created,
                "item": created,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class PrescriptionOrderDetailView(GenericRepositoryDetailView):
    repo = prescription_order_repo


class PrescriptionOrderActionView(APIView):
    repo = prescription_order_repo

    def post(self, request, pk, action):
        try:
            reason = (request.data or {}).get("reason", "")
            if action == "cancel":
                updated = self.repo.cancel_order(pk, reason=reason)
            elif action == "mark-unavailable":
                line_id = (request.data or {}).get("line_id", "")
                updated = self.repo.mark_item_unavailable(pk, line_id=line_id, reason=reason)
            else:
                return Response({"success": False, "error": f"Unknown prescription action '{action}'."}, status=status.HTTP_400_BAD_REQUEST)
            _audit_domain_mutation(request, f"RX_{action.upper()}", "PrescriptionOrder", pk, reason)
            return Response({"success": True, "prescription": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class SupplierListCreateView(GenericRepositoryListCreateView):
    repo = supplier_repo
    entity_plural = "suppliers"


class SupplierDetailView(GenericRepositoryDetailView):
    repo = supplier_repo


class PurchaseOrderListCreateView(GenericRepositoryListCreateView):
    repo = purchase_order_repo
    entity_plural = "purchase_orders"

    def post(self, request):
        try:
            created = self.repo.create_po(request.data or {})
            _audit_domain_mutation(request, "CREATE_PURCHASEORDER", "PurchaseOrder", created.get("id", ""), created.get("po_no", ""))
            return Response({"success": True, "purchase_order": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class PurchaseOrderDetailView(GenericRepositoryDetailView):
    repo = purchase_order_repo


class GoodsReceiptListCreateView(GenericRepositoryListCreateView):
    repo = grn_repo
    entity_plural = "grns"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            created = self.repo.receive_goods(request.data or {}, actor=actor_name)
            _audit_domain_mutation(request, "CREATE_GRN", "GoodsReceiptNote", created.get("id", ""), created.get("grn_no", ""))
            return Response({"success": True, "grn": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class GoodsReceiptReturnView(APIView):
    repo = grn_repo

    def post(self, request, pk):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            updated = self.repo.purchase_return(pk, request.data or {}, actor=actor_name)
            _audit_domain_mutation(request, "GRN_PURCHASE_RETURN", "GoodsReceiptNote", pk, "")
            return Response({"success": True, "grn": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class MedicineBatchListCreateView(GenericRepositoryListCreateView):
    repo = medicine_batch_repo
    entity_plural = "batches"


class MedicineBatchAdjustView(APIView):
    repo = medicine_batch_repo

    def post(self, request, pk):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            delta = int((request.data or {}).get("delta") or 0)
            reason = (request.data or {}).get("reason", "")
            updated = self.repo.adjust_batch(pk, delta, reason=reason, actor=actor_name)
            _audit_domain_mutation(request, "ADJUST_BATCH", "MedicineBatch", pk, f"delta={delta}")
            return Response({"success": True, "batch": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except (ValidationError, ValueError, TypeError) as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class StockLedgerListView(GenericRepositoryListCreateView):
    repo = stock_ledger_repo
    entity_plural = "ledger"


class InventoryAlertsView(APIView):
    def get(self, request):
        return Response({"success": True, **medicine_batch_repo.get_alerts()}, status=status.HTTP_200_OK)


class PharmacyDispenseReturnView(APIView):
    repo = pharmacy_dispense_repo

    def post(self, request, pk):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            updated = self.repo.return_dispense(pk, request.data or {}, actor=actor_name)
            _audit_domain_mutation(request, "PHARMACY_RETURN", "PharmacyDispense", pk, "")
            return Response({"success": True, "dispense": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class PharmacyDispenseListCreateView(GenericRepositoryListCreateView):
    repo = pharmacy_dispense_repo
    entity_plural = "dispenses"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            payload = dict(request.data or {})
            if actor and getattr(actor, "is_authenticated", False) and not payload.get("dispensed_by"):
                payload["dispensed_by"] = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            dispense = self.repo.dispense_items(payload)
            return Response({
                "success": True,
                "message": f"Dispensed successfully ({dispense.get('dispense_no')}).",
                "dispense": dispense,
                "item": dispense,
            }, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class NursingTaskListCreateView(GenericRepositoryListCreateView):
    repo = nursing_task_repo
    entity_plural = "tasks"


class NursingTaskDetailView(GenericRepositoryDetailView):
    repo = nursing_task_repo


class RefundRequestListCreateView(GenericRepositoryListCreateView):
    repo = refund_repo
    entity_plural = "refunds"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            payload = dict(request.data or {})
            if actor and getattr(actor, "is_authenticated", False) and not payload.get("requested_by"):
                payload["requested_by"] = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            rec = self.repo.submit_request(payload)
            return Response({"success": True, "item": rec, "refund": rec}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RefundRequestActionView(APIView):
    repo = refund_repo

    def post(self, request, pk, action):
        actor = getattr(request, "user", None)
        if not actor or not getattr(actor, "is_authenticated", False):
            return Response({"success": False, "error": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)
        if not (actor.has_perm("finance_operations", "approve") or actor.has_perm("accounts", "approve")):
            return Response({"success": False, "error": "Approval authority required for refund actions."}, status=status.HTTP_403_FORBIDDEN)
        if action not in ("approve", "reject"):
            return Response({"success": False, "error": "Invalid refund action."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            updated = self.repo.update(pk, {
                "status": "Approved" if action == "approve" else "Rejected",
                "approved_by": getattr(actor, "full_name", "") or getattr(actor, "username", ""),
                "approved_at": now_ist_iso(),
                "approval_notes": (request.data or {}).get("notes", ""),
            })
            return Response({"success": True, "item": updated, "refund": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ExpenseListCreateView(GenericRepositoryListCreateView):
    repo = expense_repo
    entity_plural = "expenses"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            payload = dict(request.data or {})
            if actor and getattr(actor, "is_authenticated", False) and not payload.get("recorded_by"):
                payload["recorded_by"] = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            rec = self.repo.record_expense(payload)
            return Response({"success": True, "item": rec, "expense": rec}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ExpenseDetailView(GenericRepositoryDetailView):
    repo = expense_repo


class CashierClosingListCreateView(GenericRepositoryListCreateView):
    repo = cashier_closing_repo
    entity_plural = "closings"

    def post(self, request):
        try:
            actor = getattr(request, "user", None)
            payload = dict(request.data or {})
            if actor and getattr(actor, "is_authenticated", False) and not payload.get("cashier_name"):
                payload["cashier_name"] = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            rec = self.repo.submit_closing(payload)
            return Response({"success": True, "item": rec, "closing": rec}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class CashierClosingDetailView(GenericRepositoryDetailView):
    repo = cashier_closing_repo


class TPAClaimListCreateView(GenericRepositoryListCreateView):
    repo = tpa_claim_repo
    entity_plural = "claims"

    def post(self, request):
        try:
            rec = self.repo.submit_claim(request.data or {})
            return Response({"success": True, "item": rec, "claim": rec}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class TPAClaimDetailView(GenericRepositoryDetailView):
    repo = tpa_claim_repo


class TPAClaimActionView(APIView):
    """POST /api/tpa-claims/<pk>/<action>/ -> approve-preauth, submit-claim, settle, reject"""

    def post(self, request, pk, action):
        try:
            rec = tpa_claim_repo.process_claim_action(pk, action, request.data or {})
            _audit_domain_mutation(request, "TPAClaim", f"TPA_{action.upper()}", pk, f"TPA {action}: {rec.get('status')}")
            return Response({"success": True, "item": rec, "claim": rec})
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SystemHealthBackupView(APIView):
    """
    GET /api/system/health-summary/ -> Live collection inventory & sizes
    GET /api/system/backup/ -> Sanitized JSON backup archive (excludes sessions, secret keys & password hashes)
    """

    def get(self, request):
        import io
        import json
        import os
        import zipfile
        from pathlib import Path
        from django.http import HttpResponse

        data_dir = Path(os.environ["MIXU_DATA_DIR"]) if os.environ.get("MIXU_DATA_DIR") else (Path(__file__).resolve().parent.parent / "data")
        wants_zip = "backup" in request.path.lower() or request.query_params.get("download") == "1"

        if wants_zip:
            actor = getattr(request, "user", None)
            if not actor or not actor.has_perm("system_health", "export"):
                return Response({"success": False, "error": "Export authority required for system backup."}, status=status.HTTP_403_FORBIDDEN)
            buf = io.BytesIO()
            with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
                if data_dir.exists():
                    for p in sorted(data_dir.glob("*.json")):
                        if p.name == "sessions.json":
                            continue
                        try:
                            raw = json.loads(p.read_text(encoding="utf-8"))
                            if p.name == "users.json" and isinstance(raw, list):
                                raw = [{k: v for k, v in u.items() if k != "password_hash"} for u in raw]
                            zf.writestr(p.name, json.dumps(raw, indent=2, ensure_ascii=False))
                        except Exception:
                            pass
            buf.seek(0)
            resp = HttpResponse(buf.getvalue(), content_type="application/zip")
            resp["Content-Disposition"] = 'attachment; filename="mixu_hospital_sanitized_backup.zip"'
            return resp

        collections = []
        total_bytes = 0
        if data_dir.exists():
            for p in sorted(data_dir.glob("*.json")):
                size = p.stat().st_size
                total_bytes += size
                count = 0
                try:
                    loaded = json.loads(p.read_text(encoding="utf-8"))
                    if isinstance(loaded, list):
                        count = len(loaded)
                    elif isinstance(loaded, dict):
                        for v in loaded.values():
                            if isinstance(v, list):
                                count = len(v)
                                break
                except Exception:
                    count = -1
                collections.append({"file": p.name, "records": count, "bytes": size})

        return Response({
            "success": True,
            "data_dir_exists": data_dir.exists(),
            "collection_count": len(collections),
            "total_bytes": total_bytes,
            "collections": collections,
        }, status=status.HTTP_200_OK)


class BranchListCreateView(GenericRepositoryListCreateView):
    repo = branch_repo
    entity_plural = "branches"


class BranchDetailView(GenericRepositoryDetailView):
    repo = branch_repo


class BloodBankListCreateView(GenericRepositoryListCreateView):
    repo = blood_bank_repo
    entity_plural = "units"

    def post(self, request):
        try:
            unit = self.repo.add_unit(request.data or {})
            return Response({"success": True, "item": unit, "unit": unit}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BloodBankDetailView(GenericRepositoryDetailView):
    repo = blood_bank_repo


class BloodBankActionView(APIView):
    repo = blood_bank_repo

    def post(self, request, pk, action):
        try:
            updated = self.repo.reserve_or_issue(pk, action, request.data or {})
            return Response({"success": True, "item": updated, "unit": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RepositoryError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class FhirPatientBundleView(APIView):
    """
    GET /api/fhir/Patient/<patient_id>/
    Exports an HL7 FHIR R4 Bundle (Patient + Encounters + DiagnosticReports) from live hospital data.
    """

    def get(self, request, patient_id):
        from . import views

        patient = views.storage.get_by_id(patient_id)
        if not patient:
            return Response({"success": False, "error": f"Patient '{patient_id}' not found."}, status=status.HTTP_404_NOT_FOUND)

        uhid = patient.get("uhid") or patient.get("id") or patient_id
        full_name = " ".join(
            p.strip() for p in [patient.get("firstName", ""), patient.get("middleName", ""), patient.get("lastName", "")] if p.strip()
        ) or uhid
        gender_raw = str(patient.get("sex") or patient.get("gender") or "unknown").lower()
        fhir_gender = "male" if gender_raw.startswith("m") else ("female" if gender_raw.startswith("f") else "unknown")

        entries = [
            {
                "fullUrl": f"urn:mixu:Patient:{uhid}",
                "resource": {
                    "resourceType": "Patient",
                    "id": uhid,
                    "identifier": [{"system": "urn:mixu:uhid", "value": uhid}],
                    "name": [{"text": full_name, "family": patient.get("lastName", ""), "given": [patient.get("firstName", "")]}],
                    "gender": fhir_gender,
                    "birthDate": patient.get("birthDate") or None,
                    "telecom": [{"system": "phone", "value": patient.get("mobile", "")}] if patient.get("mobile") else [],
                    "address": [{"text": patient.get("streetAddress", ""), "city": patient.get("city", ""), "state": patient.get("state", "")}],
                },
            }
        ]

        visits = patient_visit_repo.get_visits_for_patient(uhid)
        for v in visits:
            entries.append({
                "fullUrl": f"urn:mixu:Encounter:{v.get('id')}",
                "resource": {
                    "resourceType": "Encounter",
                    "id": v.get("id"),
                    "status": "finished",
                    "class": {"code": "AMB", "display": v.get("visit_type", "ambulatory")},
                    "subject": {"reference": f"Patient/{uhid}", "display": full_name},
                    "period": {"start": v.get("visit_date")},
                    "reasonCode": [{"text": v.get("chief_complaint", "")}] if v.get("chief_complaint") else [],
                },
            })

        invs = [
            inv for inv in InvestigationListCreateView.repo.get_all()
            if str(inv.get("uhid") or inv.get("patient_id") or "").strip().lower() == str(uhid).strip().lower()
        ]
        for inv in invs:
            entries.append({
                "fullUrl": f"urn:mixu:DiagnosticReport:{inv.get('id')}",
                "resource": {
                    "resourceType": "DiagnosticReport",
                    "id": inv.get("id"),
                    "status": "final" if inv.get("sample_status") in ("Completed", "Delivered") else "registered",
                    "code": {"text": inv.get("test_name", "Laboratory Investigation")},
                    "subject": {"reference": f"Patient/{uhid}", "display": full_name},
                    "effectiveDateTime": inv.get("order_date"),
                    "conclusion": inv.get("impression") or "",
                },
            })

        echos = views.echo_report_storage.get_all(uhid=uhid)
        for ec in echos:
            entries.append({
                "fullUrl": f"urn:mixu:DiagnosticReport:{ec.get('id')}",
                "resource": {
                    "resourceType": "DiagnosticReport",
                    "id": ec.get("id"),
                    "status": "final" if ec.get("status") == "Final" else "preliminary",
                    "category": [{"text": "2D Echocardiography"}],
                    "code": {"text": ec.get("indication") or ec.get("c_o") or "2D Echocardiography"},
                    "subject": {"reference": f"Patient/{uhid}", "display": full_name},
                    "effectiveDateTime": ec.get("reportDate"),
                    "conclusion": ec.get("conclusion") or "",
                },
            })

        bundle = {
            "resourceType": "Bundle",
            "id": f"mixu-fhir-{uhid}",
            "type": "collection",
            "timestamp": now_ist_iso(),
            "total": len(entries),
            "entry": entries,
        }
        return Response(bundle, status=status.HTTP_200_OK)


class EmergencyVisitListCreateView(GenericRepositoryListCreateView):
    repo = emergency_repo
    entity_plural = "emergency_visits"

    def post(self, request):
        try:
            created = self.repo.register_er(request.data or {})
            _audit_domain_mutation(request, "REGISTER_ER", "Emergency", created.get("id", ""), created.get("er_no", ""))
            return Response({"success": True, "emergency_visit": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class EmergencyVisitDetailView(GenericRepositoryDetailView):
    repo = emergency_repo


class EmergencyVisitActionView(APIView):
    repo = emergency_repo

    def post(self, request, pk, action):
        try:
            updated = self.repo.transition_er(pk, action, request.data or {})
            _audit_domain_mutation(request, f"ER_{action.upper()}", "Emergency", pk, updated.get("outcome", ""))
            return Response({"success": True, "emergency_visit": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class RadiologyOrderListCreateView(GenericRepositoryListCreateView):
    repo = radiology_repo
    entity_plural = "radiology_orders"

    def post(self, request):
        try:
            created = self.repo.create_rad_order(request.data or {})
            _audit_domain_mutation(request, "CREATE_RADIOLOGY", "Radiology", created.get("id", ""), created.get("rad_no", ""))
            return Response({"success": True, "radiology_order": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class RadiologyOrderDetailView(GenericRepositoryDetailView):
    repo = radiology_repo


class MedicalRecordsSummaryView(APIView):
    """Longitudinal Patient 360 Medical Records Summary."""
    def get(self, request, patient_id):
        from .storage import storage as patient_storage
        from .views import echo_report_storage
        patient = patient_storage.get_by_id(patient_id, include_archived=True)
        if not patient:
            return Response({"success": False, "error": f"Patient '{patient_id}' not found."}, status=status.HTTP_404_NOT_FOUND)
        uhid = str(patient.get("uhid") or patient.get("id") or patient_id).strip().lower()

        def _m(rec):
            return any(str(rec.get(k) or "").strip().lower() == uhid for k in ("uhid", "patient_id", "patientId"))

        return Response({
            "success": True,
            "patient": patient,
            "visits": [v for v in patient_visit_repo.get_all(active_only=False) if _m(v)],
            "prescriptions": [r for r in prescription_order_repo.get_all(active_only=False) if _m(r)],
            "investigations": [i for i in investigation_repo.get_all(active_only=False) if _m(i)],
            "radiology": [r for r in radiology_repo.get_all(active_only=False) if _m(r)],
            "echo_reports": echo_report_storage.get_all(uhid=patient.get("uhid")),
            "ot_entries": [o for o in ot_repo.get_all(active_only=False) if _m(o)],
            "admissions": [a for a in admission_repo.get_all(active_only=False) if _m(a)],
            "discharges": [d for d in discharge_repo.get_all(active_only=False) if _m(d)],
            "emergency_visits": [e for e in emergency_repo.get_all(active_only=False) if _m(e)],
        }, status=status.HTTP_200_OK)


class SubStoreListCreateView(GenericRepositoryListCreateView):
    repo = substore_repo
    entity_plural = "substores"


class StockTransferListCreateView(GenericRepositoryListCreateView):
    repo = stock_transfer_repo
    entity_plural = "transfers"

    def post(self, request):
        try:
            created = self.repo.create_request(request.data or {})
            _audit_domain_mutation(request, "CREATE_STOCKTRANSFER", "SubStore", created.get("id", ""), created.get("trf_no", ""))
            return Response({"success": True, "transfer": created, "item": created}, status=status.HTTP_201_CREATED)
        except (RecordNotFoundError, ValidationError) as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class StockTransferActionView(APIView):
    repo = stock_transfer_repo

    def post(self, request, pk, action):
        try:
            actor = getattr(request, "user", None)
            actor_name = getattr(actor, "full_name", "") or getattr(actor, "username", "")
            updated = self.repo.transition_transfer(pk, action, actor=actor_name)
            _audit_domain_mutation(request, f"TRANSFER_{action.upper()}", "SubStore", pk, updated.get("status", ""))
            return Response({"success": True, "transfer": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class DutyRosterListCreateView(GenericRepositoryListCreateView):
    repo = duty_roster_repo
    entity_plural = "rosters"

    def post(self, request):
        try:
            created = self.repo.schedule_shift(request.data or {})
            _audit_domain_mutation(request, "CREATE_ROSTER", "DutyRoster", created.get("id", ""), f"{created.get('staff_name')} {created.get('duty_date')} {created.get('shift')}")
            return Response({"success": True, "roster": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class DutyRosterDetailView(GenericRepositoryDetailView):
    repo = duty_roster_repo


class DutyRosterAttendanceView(APIView):
    """POST /api/duty-roster/<pk>/mark-attendance/"""

    def post(self, request, pk):
        try:
            body = request.data or {}
            updated = duty_roster_repo.mark_attendance(
                pk,
                body.get("attendance_status") or "",
                str(body.get("notes") or ""),
            )
            _audit_domain_mutation(request, "ROSTER_ATTENDANCE", "DutyRoster", pk, updated.get("attendance_status", ""))
            return Response({"success": True, "roster": updated, "item": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class AlertCenterView(APIView):
    """
    GET /api/alerts/center/ -> Aggregates live cross-module hospital alerts + persistent notifications
    POST /api/alerts/center/ -> Post a new hospital notification/announcement
    """

    def get(self, request):
        from datetime import datetime
        from zoneinfo import ZoneInfo

        today = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%Y-%m-%d")
        live_alerts = []

        inv_alerts = medicine_batch_repo.get_alerts()
        for b in inv_alerts.get("expired", []):
            live_alerts.append({
                "id": f"EXP-{b.get('id')}",
                "category": "Pharmacy",
                "severity": "critical",
                "title": f"Expired Batch: {b.get('medicine_name')} ({b.get('batch_no')})",
                "detail": f"Expired on {b.get('expiry_date')} | Qty: {b.get('qty_available')}",
                "route": "/pharmacy-dispensing",
            })
        for b in inv_alerts.get("expiring_soon", []):
            live_alerts.append({
                "id": f"EXPS-{b.get('id')}",
                "category": "Pharmacy",
                "severity": "warning",
                "title": f"Expiring Soon: {b.get('medicine_name')} ({b.get('batch_no')})",
                "detail": f"Expires {b.get('expiry_date')} | Qty: {b.get('qty_available')}",
                "route": "/pharmacy-dispensing",
            })

        for inv in investigation_repo.get_all(active_only=True):
            if inv.get("status") == "Verified" and not inv.get("reviewed_by_doctor"):
                has_abn = any(
                    str(r.get("flag") or "") in ("Low", "High", "Critical")
                    for r in (inv.get("result_values") or [])
                )
                if has_abn:
                    live_alerts.append({
                        "id": f"LAB-{inv.get('id')}",
                        "category": "Laboratory",
                        "severity": "critical",
                        "title": f"Abnormal Lab Result: {inv.get('patient_name')} ({inv.get('test_name')})",
                        "detail": "Verified with Low/High/Critical flags; awaiting doctor review.",
                        "route": "/doctor-dashboard",
                    })

        for rf in refund_repo.get_all(active_only=True):
            if rf.get("status") == "Pending":
                live_alerts.append({
                    "id": f"RFD-{rf.get('id')}",
                    "category": "Finance",
                    "severity": "warning",
                    "title": f"Pending Refund Request: {rf.get('patient_name')}",
                    "detail": f"Amount: ₹{rf.get('amount')} | Reason: {rf.get('reason')}",
                    "route": "/finance-operations",
                })

        for cl in tpa_claim_repo.get_all(active_only=True):
            if cl.get("status") == "Pre-Auth Requested":
                live_alerts.append({
                    "id": f"TPA-{cl.get('id')}",
                    "category": "Insurance / TPA",
                    "severity": "info",
                    "title": f"TPA Pre-Auth Pending: {cl.get('patient_name')} ({cl.get('insurance_company')})",
                    "detail": f"Claimed: ₹{cl.get('claimed_amount')}",
                    "route": "/finance-operations",
                })

        for ot in ot_repo.get_all(active_only=True):
            if str(ot.get("surgery_date") or "")[:10] == today and ot.get("status") in ("Scheduled", "Pre-Op Ready"):
                live_alerts.append({
                    "id": f"OT-{ot.get('id')}",
                    "category": "Operation Theatre",
                    "severity": "info",
                    "title": f"OT Today ({ot.get('ot_room', 'OT-1')} {ot.get('start_time', '')}): {ot.get('procedure_name')}",
                    "detail": f"Patient: {ot.get('patient_name')} | Status: {ot.get('status')}",
                    "route": "/ot-entry",
                })

        user = getattr(request, "user", None)
        username = getattr(user, "username", "")
        notifications = list(reversed(notification_repo.get_all(active_only=True)))
        return Response({
            "success": True,
            "live_alerts": live_alerts,
            "notifications": notifications,
            "unread_count": sum(1 for n in notifications if username and username not in (n.get("read_by") or [])),
        }, status=status.HTTP_200_OK)

    def post(self, request):
        try:
            user = getattr(request, "user", None)
            author = getattr(user, "full_name", "") or getattr(user, "username", "")
            created = notification_repo.post_notification(request.data or {}, author=author)
            _audit_domain_mutation(request, "CREATE_NOTIFICATION", "Alerts", created.get("id", ""), created.get("title", ""))
            return Response({"success": True, "notification": created, "item": created}, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class NotificationReadView(APIView):
    """POST /api/alerts/center/<pk>/read/"""

    def post(self, request, pk):
        try:
            user = getattr(request, "user", None)
            username = getattr(user, "username", "") or "user"
            updated = notification_repo.mark_read(pk, username)
            return Response({"success": True, "notification": updated}, status=status.HTTP_200_OK)
        except RecordNotFoundError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
