import io
import json
import os
import shutil
import tempfile
import uuid
from pathlib import Path
from django.test import TestCase, SimpleTestCase
from rest_framework.test import APIClient
from rest_framework import status
from .storage import PatientJSONStorage


def _attach_isolated_super_admin(client: APIClient, temp_dir: str):
    """Configures isolated MIXU_DATA_DIR with roles + super_admin user and attaches Bearer token."""
    from . import auth_views
    from .security import create_session

    orig_data_dir = os.environ.get("MIXU_DATA_DIR")
    os.environ["MIXU_DATA_DIR"] = str(temp_dir)
    auth_views.ensure_default_roles_and_users()

    admin_user = {
        "id": "USR-TEST-ADMIN",
        "username": "test_super_admin",
        "full_name": "Test Super Admin",
        "email": "testadmin@mixuhospital.local",
        "phone": "",
        "role_id": "super_admin",
        "is_active": True,
        "password_hash": auth_views.hash_password("TestAdmin@123"),
        "department": "Administration",
    }
    Path(temp_dir, "users.json").write_text(json.dumps([admin_user], indent=2), encoding="utf-8")
    token = create_session(admin_user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return orig_data_dir


def _restore_data_dir(orig_data_dir):
    if orig_data_dir is None:
        os.environ.pop("MIXU_DATA_DIR", None)
    else:
        os.environ["MIXU_DATA_DIR"] = orig_data_dir


class PatientModuleAPITests(SimpleTestCase):
    """
    Test suite for Patient Registration JSON storage and REST API endpoints.
    Uses an isolated temporary storage file to avoid touching development data.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.temp_file = Path(self.temp_dir) / "test_patients.json"
        self.storage = PatientJSONStorage(file_path=self.temp_file)

        # Patch the views' storage instance
        from . import views
        self.orig_storage = views.storage
        views.storage = self.storage

        from .bill_storage import BillJSONStorage
        import patients.bill_storage
        self.temp_bills_file = Path(self.temp_dir) / "test_bills.json"
        self.test_bill_storage = BillJSONStorage(file_path=self.temp_bills_file)
        self.orig_bill_storage = patients.bill_storage.bill_storage
        patients.bill_storage.bill_storage = self.test_bill_storage

        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        from . import views
        import patients.bill_storage
        views.storage = self.orig_storage
        patients.bill_storage.bill_storage = self.orig_bill_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)


    def test_initial_patient_list_is_empty(self):
        """Test GET /api/patients/ returns empty list initially."""
        response = self.client.get("/api/patients/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["count"], 0)
        self.assertEqual(response.data["patients"], [])

    def test_create_patient_validation_failures(self):
        """Test POST /api/patients/ rejects invalid or missing required fields."""
        # Missing firstName
        payload_no_name = {
            "mobile": "9876543210",
            "age": "30",
            "hospitalDoctor": "Dr. Sharma"
        }
        res = self.client.post("/api/patients/", payload_no_name, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("firstName", res.data["details"])

        # Invalid mobile format
        payload_bad_mobile = {
            "firstName": "John",
            "mobile": "123",
            "age": "30",
            "hospitalDoctor": "Dr. Sharma"
        }
        res = self.client.post("/api/patients/", payload_bad_mobile, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("mobile", res.data["details"])

        # Invalid age
        payload_bad_age = {
            "firstName": "John",
            "mobile": "9876543210",
            "age": "999",
            "hospitalDoctor": "Dr. Sharma"
        }
        res = self.client.post("/api/patients/", payload_bad_age, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("age", res.data["details"])

    def test_create_and_retrieve_patient(self):
        """Test POST /api/patients/ creates a patient and saves to JSON file."""
        payload = {
            "category": "NEW",
            "firstName": "Aarav",
            "lastName": "Patel",
            "mobile": "9876543210",
            "age": "28",
            "sex": "Male",
            "hospitalDoctor": "Dr. NILESH MAHALE",
            "city": "SURAT",
            "state": "GUJARAT"
        }
        create_res = self.client.post("/api/patients/", payload, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["success"])

        patient = create_res.data["patient"]
        uhid = patient["uhid"]
        self.assertTrue(uhid.startswith("UHID-"))
        self.assertEqual(patient["firstName"], "Aarav")
        self.assertIn("createdAt", patient)
        self.assertIn("updatedAt", patient)

        # Confirm saved in JSON file on disk
        with open(self.temp_file, "r", encoding="utf-8") as f:
            disk_data = json.load(f)
            self.assertEqual(len(disk_data["patients"]), 1)
            self.assertEqual(disk_data["patients"][0]["uhid"], uhid)

        # GET /api/patients/<uhid>/
        get_res = self.client.get(f"/api/patients/{uhid}/")
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data["patient"]["firstName"], "Aarav")

    def test_update_patient(self):
        """Test PUT /api/patients/<id>/ updates fields and preserves UHID + createdAt."""
        create_res = self.client.post(
            "/api/patients/",
            {
                "firstName": "Priya",
                "lastName": "Shah",
                "mobile": "9825012345",
                "age": "32",
                "sex": "Female",
                "hospitalDoctor": "Dr. NILESH MAHALE"
            },
            format="json"
        )
        patient_id = create_res.data["patient"]["id"]
        original_created_at = create_res.data["patient"]["createdAt"]

        # Update
        update_res = self.client.put(
            f"/api/patients/{patient_id}/",
            {
                "firstName": "Priya",
                "lastName": "Shah-Desai",
                "mobile": "9825012345",
                "age": "33",
                "hospitalDoctor": "Dr. NILESH MAHALE",
                "city": "AHMEDABAD"
            },
            format="json"
        )
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        updated = update_res.data["patient"]
        self.assertEqual(updated["lastName"], "Shah-Desai")
        self.assertEqual(updated["age"], "33")
        self.assertEqual(updated["city"], "AHMEDABAD")
        self.assertEqual(updated["createdAt"], original_created_at)
        self.assertEqual(updated["id"], patient_id)

    def test_delete_patient(self):
        """Test DELETE /api/patients/<id>/ removes patient from JSON storage."""
        create_res = self.client.post(
            "/api/patients/",
            {
                "firstName": "Vikram",
                "lastName": "Mehta",
                "mobile": "9898012345",
                "age": "45",
                "hospitalDoctor": "Dr. NILESH MAHALE"
            },
            format="json"
        )
        patient_id = create_res.data["patient"]["id"]

        del_res = self.client.delete(f"/api/patients/{patient_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertTrue(del_res.data["success"])

        # Confirm 404 on subsequent get
        get_res = self.client.get(f"/api/patients/{patient_id}/")
        self.assertEqual(get_res.status_code, status.HTTP_404_NOT_FOUND)

        # Confirm empty in JSON file
        with open(self.temp_file, "r", encoding="utf-8") as f:
            disk_data = json.load(f)
            self.assertEqual(len(disk_data["patients"]), 0)

    def test_instant_search_and_filters(self):
        """Test GET /api/patients/ search and filter query parameters."""
        # Insert 3 test patients
        self.client.post("/api/patients/", {
            "firstName": "Karan", "lastName": "Kapoor", "mobile": "9111111111",
            "age": "25", "sex": "Male", "hospitalDoctor": "Dr. Sharma", "city": "SURAT"
        }, format="json")
        self.client.post("/api/patients/", {
            "firstName": "Kavita", "lastName": "Kapoor", "mobile": "9222222222",
            "age": "27", "sex": "Female", "hospitalDoctor": "Dr. Sharma", "city": "MUMBAI"
        }, format="json")
        self.client.post("/api/patients/", {
            "firstName": "Amit", "lastName": "Verma", "mobile": "9333333333",
            "age": "40", "sex": "Male", "hospitalDoctor": "Dr. Patel", "city": "SURAT"
        }, format="json")

        # Search by partial name "kav"
        res = self.client.get("/api/patients/?search=kav")
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["patients"][0]["firstName"], "Kavita")

        # Search by surname "Kapoor" -> should match 2
        res = self.client.get("/api/patients/?search=kapoor")
        self.assertEqual(res.data["count"], 2)

        # Filter by gender "Female"
        res = self.client.get("/api/patients/?gender=Female")
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["patients"][0]["firstName"], "Kavita")

        # Combined search "Kapoor" + gender "Male" -> should match 1 ("Karan")
        res = self.client.get("/api/patients/?search=kapoor&gender=Male")
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["patients"][0]["firstName"], "Karan")

    def test_patient_sticker_pdf_endpoint(self):
        """Test GET /api/patients/<patient_id>/sticker.pdf generates valid PDF with scannable barcode."""
        # Create a patient
        create_res = self.client.post("/api/patients/", {
            "firstName": "VIPUL",
            "middleName": "KUMAR",
            "lastName": "VASAVA",
            "birthDate": "1996-01-01",
            "age": "30",
            "ageUnit": "Years",
            "sex": "Male",
            "hospitalDoctor": "Dr. DEVANG DESAI / JIGAR PATEL",
            "referenceBy": "DR. DAYARAM VASAVA",
            "mobile": "8141298303",
            "streetAddress": "SURAT",
            "city": "SURAT",
            "state": "GUJARAT",
        }, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        uhid = create_res.data["patient"]["uhid"]

        # Call sticker endpoint
        pdf_res = self.client.get(f"/api/patients/{uhid}/sticker.pdf")
        self.assertEqual(pdf_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pdf_res["Content-Type"], "application/pdf")
        self.assertIn(f'filename="Patient_Sticker_{uhid}.pdf"', pdf_res["Content-Disposition"])
        # Verify PDF header and A4 page dimensions
        content = pdf_res.content
        self.assertTrue(content.startswith(b"%PDF-"))

        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(content))
        self.assertEqual(len(reader.pages), 1)
        p0 = reader.pages[0]
        w_mm = float(p0.mediabox.width) * 25.4 / 72.0
        h_mm = float(p0.mediabox.height) * 25.4 / 72.0
        self.assertAlmostEqual(w_mm, 210.0, delta=1.0)
        self.assertAlmostEqual(h_mm, 297.0, delta=1.0)

        # Verify extracted text contains hospital name 'XYZ' and patient UHID
        pdf_text = p0.extract_text()
        self.assertIn("XYZ", pdf_text)
        self.assertIn(uhid, pdf_text)

        # Verify barcode generation and scan verification from embedded PDF image
        import zxingcpp
        from PIL import Image

        images = list(p0.images)
        self.assertGreater(len(images), 0)
        embedded_img = Image.open(io.BytesIO(images[0].data))
        scan_results = zxingcpp.read_barcodes(embedded_img)
        self.assertGreater(len(scan_results), 0)
        self.assertEqual(scan_results[0].text, uhid)
        self.assertIn("128", str(scan_results[0].format))

        # Test invalid patient ID returns 404
        bad_res = self.client.get("/api/patients/NON-EXISTENT-ID/sticker.pdf")
        self.assertEqual(bad_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_hospital_config_endpoint(self):
        """Test GET /api/hospital/config/ returns centralized hospital details."""
        res = self.client.get("/api/hospital/config/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        cfg = res.data["config"]
        self.assertEqual(cfg["name"], "XYZ")
        self.assertEqual(cfg["address"], "XYZ")
        self.assertEqual(cfg["phone"], "XYZ")
        self.assertEqual(cfg["email"], "XYZ")

    def test_patient_bill_and_pdf_endpoints(self):
        """Test bill generation, stable invoice number, and A4 printable PDF generation."""
        # Create a patient
        create_res = self.client.post("/api/patients/", {
            "firstName": "KAMRUNBANU",
            "middleName": "ISRAIL",
            "lastName": "SHAH",
            "birthDate": "1956-01-01",
            "age": "70",
            "ageUnit": "Years",
            "sex": "Female",
            "hospitalDoctor": "Dr. DEVANG DESAI / JIGAR PATEL",
            "referenceBy": "DR. NIKUNJ VITHALANI",
            "mobile": "9825850725",
            "streetAddress": "SURAT",
            "city": "SURAT",
            "state": "GUJARAT",
        }, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        uhid = create_res.data["patient"]["uhid"]

        # 1. Initially, no bill exists
        get_bill_res = self.client.get(f"/api/patients/{uhid}/bill/")
        self.assertEqual(get_bill_res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(get_bill_res.data["exists"])

        # 2. Issue a bill
        issue_res = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [
                {"srNo": 1, "details": "OPD Consultation / Registration Charge", "rate": 500.0, "amount": 500.0}
            ],
            "paymentType": "Cash",
            "amountReceived": 500.0,
        }, format="json")
        self.assertEqual(issue_res.status_code, status.HTTP_200_OK)
        bill_data = issue_res.data["bill"]
        invoice_no = bill_data["invoiceNo"]
        self.assertTrue(invoice_no.startswith("OPD"))
        self.assertEqual(bill_data["totalAmount"], 500.0)
        self.assertEqual(bill_data["amountReceived"], 500.0)
        self.assertEqual(bill_data["dueAmount"], 0.0)
        self.assertEqual(bill_data["patientName"], "KAMRUNBANU ISRAIL SHAH")

        # 3. Repeated POST or GET must return the identical bill with same invoiceNo
        re_post_res = self.client.post(f"/api/patients/{uhid}/bill/", format="json")
        self.assertEqual(re_post_res.status_code, status.HTTP_200_OK)
        self.assertEqual(re_post_res.data["bill"]["invoiceNo"], invoice_no)

        re_get_res = self.client.get(f"/api/patients/{uhid}/bill/")
        self.assertEqual(re_get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(re_get_res.data["bill"]["invoiceNo"], invoice_no)

        # 4. Request PDF for this patient
        pdf_res = self.client.get(f"/api/patients/{uhid}/bill.pdf")
        self.assertEqual(pdf_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pdf_res["Content-Type"], "application/pdf")
        self.assertTrue(pdf_res.content.startswith(b"%PDF-"))

        # 5. Non-existent patient returns 404
        bad_bill_res = self.client.get("/api/patients/NON-EXISTENT/bill.pdf")
        self.assertEqual(bad_bill_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_charge_master_endpoint(self):
        """Test GET /api/charges/ returns configured active hospital charges."""
        res = self.client.get("/api/charges/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        charges = res.data["charges"]
        self.assertGreater(len(charges), 0)
        names = [c["name"] for c in charges]
        self.assertIn("Consultation Charge", names)
        self.assertIn("ECG / Diagnostic Procedure", names)

    def test_dynamic_multi_row_bill_calculation(self):
        """Test issuing bill with multiple dynamic charge rows and backend total recalculation."""
        create_res = self.client.post("/api/patients/", {
            "firstName": "RAHUL",
            "lastName": "VERMA",
            "birthDate": "1990-05-15",
            "age": "36",
            "sex": "Male",
            "hospitalDoctor": "Dr. NILESH MAHALE",
            "mobile": "9876543210",
        }, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        uhid = create_res.data["patient"]["uhid"]

        # Issue bill with 3 dynamic charges
        issue_res = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [
                {"details": "Consultation Charge"}, # Authoritative amount should be 500
                {"details": "ECG / Diagnostic Procedure"}, # Authoritative amount should be 350
                {"details": "Dressing / Nursing Charge"}, # Authoritative amount should be 200
            ],
            "paymentType": "UPI",
            "amountReceived": 1000.0,
            "forceNew": True
        }, format="json")
        self.assertEqual(issue_res.status_code, status.HTTP_200_OK)
        bill = issue_res.data["bill"]
        self.assertEqual(len(bill["items"]), 3)
        self.assertEqual(bill["items"][0]["amount"], 500.0)
        self.assertEqual(bill["items"][1]["amount"], 350.0)
        self.assertEqual(bill["items"][2]["amount"], 200.0)
        self.assertEqual(bill["totalAmount"], 1050.0)
        self.assertEqual(bill["amountReceived"], 1000.0)
        self.assertEqual(bill["dueAmount"], 50.0)

    def test_bill_discount_calculation_and_validation(self):
        """Test issuing bill with percentage discount and fixed discount, verifying net payable and PDF."""
        create_res = self.client.post("/api/patients/", {
            "firstName": "PRIYA",
            "lastName": "SHAH",
            "age": "29",
            "sex": "Female",
            "hospitalDoctor": "Dr. ASHOK PATEL",
            "mobile": "9876543211",
        }, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        uhid = create_res.data["patient"]["uhid"]

        # 1. Percentage discount: Subtotal 1000, 10% discount -> 100 discount, net payable 900
        res = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [
                {"details": "Consultation Charge", "rate": 500.0, "amount": 500.0},
                {"details": "Consultation Charge", "rate": 500.0, "amount": 500.0},
            ],
            "discountType": "percentage",
            "discountValue": 10.0,
            "discountDoctor": "Dr. ASHOK PATEL",
            "discountRemark": "Follow-up concession",
            "amountReceived": 800.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        b = res.data["bill"]
        self.assertEqual(b["subtotal"], 1000.0)
        self.assertEqual(b["discountType"], "percentage")
        self.assertEqual(b["discountValue"], 10.0)
        self.assertEqual(b["discountAmount"], 100.0)
        self.assertEqual(b["discountDoctor"], "Dr. ASHOK PATEL")
        self.assertEqual(b["discountRemark"], "Follow-up concession")
        self.assertEqual(b["netPayable"], 900.0)
        self.assertEqual(b["totalAmount"], 900.0)
        self.assertEqual(b["amountReceived"], 800.0)
        self.assertEqual(b["dueAmount"], 100.0)

        # 2. Fixed discount: Subtotal 1000, 150 fixed discount -> net payable 850
        res2 = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [
                {"details": "Consultation Charge", "rate": 500.0, "amount": 500.0},
                {"details": "Consultation Charge", "rate": 500.0, "amount": 500.0},
            ],
            "discountType": "fixed",
            "discountValue": 150.0,
            "discountDoctor": "Dr. ASHOK PATEL",
            "discountRemark": "Senior citizen flat discount",
            "amountReceived": 850.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        b2 = res2.data["bill"]
        self.assertEqual(b2["subtotal"], 1000.0)
        self.assertEqual(b2["discountType"], "fixed")
        self.assertEqual(b2["discountValue"], 150.0)
        self.assertEqual(b2["discountAmount"], 150.0)
        self.assertEqual(b2["netPayable"], 850.0)
        self.assertEqual(b2["dueAmount"], 0.0)

        # 3. Boundary validation (ISS-P1-02 / BND-04): reject negative payment, negative discount, discount > subtotal
        neg_pay = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [{"details": "Consultation Charge"}],
            "amountReceived": -50.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(neg_pay.status_code, status.HTTP_400_BAD_REQUEST)

        neg_disc = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [{"details": "Consultation Charge"}],
            "discountType": "fixed",
            "discountValue": -100.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(neg_disc.status_code, status.HTTP_400_BAD_REQUEST)

        over_disc = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [{"details": "Consultation Charge"}],
            "discountType": "fixed",
            "discountValue": 9999.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(over_disc.status_code, status.HTTP_400_BAD_REQUEST)

        over_pct = self.client.post(f"/api/patients/{uhid}/bill/", {
            "items": [{"details": "Consultation Charge"}],
            "discountType": "percentage",
            "discountValue": 120.0,
            "forceNew": True,
        }, format="json")
        self.assertEqual(over_pct.status_code, status.HTTP_400_BAD_REQUEST)

    def test_persistent_invoice_numbering_never_restarts(self):
        """Test invoice sequence increments sequentially and never restarts across multiple bills."""
        # Create 3 distinct patients
        u1 = self.client.post("/api/patients/", {"firstName": "P1", "lastName": "T", "age": "20", "hospitalDoctor": "Dr. NILESH MAHALE", "mobile": "9800000001"}, format="json").data["patient"]["uhid"]
        u2 = self.client.post("/api/patients/", {"firstName": "P2", "lastName": "T", "age": "21", "hospitalDoctor": "Dr. NILESH MAHALE", "mobile": "9800000002"}, format="json").data["patient"]["uhid"]
        u3 = self.client.post("/api/patients/", {"firstName": "P3", "lastName": "T", "age": "22", "hospitalDoctor": "Dr. NILESH MAHALE", "mobile": "9800000003"}, format="json").data["patient"]["uhid"]

        b1 = self.client.post(f"/api/patients/{u1}/bill/", {"forceNew": True}, format="json").data["bill"]
        b2 = self.client.post(f"/api/patients/{u2}/bill/", {"forceNew": True}, format="json").data["bill"]
        b3 = self.client.post(f"/api/patients/{u3}/bill/", {"forceNew": True}, format="json").data["bill"]

        inv1 = b1["invoiceNo"]
        inv2 = b2["invoiceNo"]
        inv3 = b3["invoiceNo"]

        seq1 = int(inv1.split("/")[1])
        seq2 = int(inv2.split("/")[1])
        seq3 = int(inv3.split("/")[1])

        self.assertEqual(seq2, seq1 + 1)
        self.assertEqual(seq3, seq2 + 1)

        # Reopening patient 1's bill returns identical invoice number
        reopen_b1 = self.client.get(f"/api/patients/{u1}/bill/").data["bill"]
        self.assertEqual(reopen_b1["invoiceNo"], inv1)

        # Reprinting / updating patient 2's bill with updateExisting returns same invoice
        update_b2 = self.client.post(f"/api/patients/{u2}/bill/", {
            "discountType": "fixed",
            "discountValue": 50.0,
            "updateExisting": True,
            "forceNew": False
        }, format="json").data["bill"]
        self.assertEqual(update_b2["invoiceNo"], inv2)
        self.assertEqual(update_b2["discountAmount"], 50.0)






class DoctorMasterAPITests(SimpleTestCase):
    """
    Test suite for Doctor Master REST APIs and JSON storage.
    Uses isolated temporary storage.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.temp_file = Path(self.temp_dir) / "test_doctors.json"

        from .doctor_storage import DoctorJSONStorage
        import patients.doctor_storage
        from . import views

        self.test_doctor_storage = DoctorJSONStorage(file_path=self.temp_file)
        self.orig_doctor_storage = patients.doctor_storage.doctor_storage
        patients.doctor_storage.doctor_storage = self.test_doctor_storage
        views.doctor_storage = self.test_doctor_storage

        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        import patients.doctor_storage
        from . import views
        patients.doctor_storage.doctor_storage = self.orig_doctor_storage
        views.doctor_storage = self.orig_doctor_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_get_doctors_list(self):
        """Test retrieving seeded doctor list."""
        res = self.client.get("/api/doctors/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertGreaterEqual(res.data["count"], 5)

    def test_search_doctor_by_name_and_speciality(self):
        """Test searching doctors by name or speciality."""
        res = self.client.get("/api/doctors/?search=Mahale")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [d["drName"] for d in res.data["doctors"]]
        self.assertTrue(any("Nilesh" in n for n in names))

        res_spec = self.client.get("/api/doctors/?speciality=Cardiology")
        self.assertEqual(res_spec.status_code, status.HTTP_200_OK)
        for d in res_spec.data["doctors"]:
            self.assertEqual(d["speciality"].lower(), "cardiology")

    def test_create_doctor_success(self):
        """Test creating a new doctor with valid data."""
        payload = {
            "drHosRef": "Hospital Doctor",
            "drType": "Pediatrician",
            "title": "Dr.",
            "drName": "Rajesh Sharma",
            "degree": "MBBS, MD (Pediatrics)",
            "speciality": "Pediatrics",
            "department": "Pediatrics",
            "drRegNo": "G-55123",
            "mobileNo": "9825998877",
            "email": "dr.rajesh@hospital.com",
            "consultationFee": 400.0,
            "city": "SURAT",
            "state": "GUJARAT",
            "status": "active"
        }
        res = self.client.post("/api/doctors/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        doc = res.data["doctor"]
        self.assertEqual(doc["drName"], "Rajesh Sharma")
        self.assertTrue(doc["id"].startswith("DR-"))

    def test_create_doctor_validation_errors(self):
        """Test validation rejects invalid mobile and empty name."""
        payload = {
            "drName": " ",
            "mobileNo": "123",  # Invalid mobile length
        }
        res = self.client.post("/api/doctors/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("drName", res.data["details"])
        self.assertIn("mobileNo", res.data["details"])

    def test_update_doctor(self):
        """Test updating an existing doctor."""
        res = self.client.get("/api/doctors/")
        first_doc = res.data["doctors"][0]
        doc_id = first_doc["id"]

        update_payload = {"consultationFee": 950.0, "speciality": "Advanced Medicine"}
        up_res = self.client.patch(f"/api/doctors/{doc_id}/", update_payload, format="json")
        self.assertEqual(up_res.status_code, status.HTTP_200_OK)
        self.assertEqual(up_res.data["doctor"]["consultationFee"], 950.0)
        self.assertEqual(up_res.data["doctor"]["speciality"], "Advanced Medicine")

    def test_deactivate_doctor(self):
        """Test deactivating a doctor marks status as inactive."""
        res = self.client.get("/api/doctors/")
        first_doc = res.data["doctors"][0]
        doc_id = first_doc["id"]

        del_res = self.client.delete(f"/api/doctors/{doc_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertEqual(del_res.data["action"], "deactivated")

        # Verify doctor is now inactive
        chk_res = self.client.get(f"/api/doctors/{doc_id}/")
        self.assertEqual(chk_res.data["doctor"]["status"], "inactive")


class MedicineMasterAPITests(SimpleTestCase):
    """
    Test suite for Medicine Master REST APIs and JSON storage.
    Uses isolated temporary storage.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.temp_file = Path(self.temp_dir) / "test_medicines.json"

        from .medicine_storage import MedicineJSONStorage
        import patients.medicine_storage
        from . import views

        self.test_medicine_storage = MedicineJSONStorage(file_path=self.temp_file)
        self.orig_medicine_storage = patients.medicine_storage.medicine_storage
        patients.medicine_storage.medicine_storage = self.test_medicine_storage
        views.medicine_storage = self.test_medicine_storage

        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        import patients.medicine_storage
        from . import views
        patients.medicine_storage.medicine_storage = self.orig_medicine_storage
        views.medicine_storage = self.orig_medicine_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_get_medicines_list(self):
        """Test retrieving seeded medicine list."""
        res = self.client.get("/api/medicines/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertGreaterEqual(res.data["count"], 5)

    def test_search_medicine_by_brand_and_generic(self):
        """Test searching medicines by brand name or generic name."""
        res = self.client.get("/api/medicines/?search=Dolo")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(res.data["medicines"]) >= 1)

        res_gen = self.client.get("/api/medicines/?search=Amoxicillin")
        self.assertEqual(res_gen.status_code, status.HTTP_200_OK)
        self.assertTrue(len(res_gen.data["medicines"]) >= 1)

    def test_create_medicine_success(self):
        """Test creating a new medicine."""
        payload = {
            "brandName": "Metpure XL 25",
            "genericName": "Metoprolol Succinate",
            "medicineGroup": "Cardiovascular",
            "dosageForm": "Tablet",
            "strength": "25 mg",
            "frequency": "0-1-0",
            "sellingPrice": 85.0,
            "purchasePrice": 55.0,
            "stockQty": 200,
            "status": "active"
        }
        res = self.client.post("/api/medicines/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        med = res.data["medicine"]
        self.assertEqual(med["brandName"], "Metpure XL 25")
        self.assertTrue(med["id"].startswith("MED-"))

    def test_create_medicine_validation_negative_values(self):
        """Test validation prevents negative prices and negative stock."""
        payload = {
            "brandName": "Test Drug",
            "genericName": "Generic Test",
            "sellingPrice": -10.0,
            "stockQty": -5
        }
        res = self.client.post("/api/medicines/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("sellingPrice", res.data["details"])
        self.assertIn("stockQty", res.data["details"])

    def test_update_and_deactivate_medicine(self):
        """Test updating stock and deactivating medicine."""
        res = self.client.get("/api/medicines/")
        first_med = res.data["medicines"][0]
        med_id = first_med["id"]

        up_res = self.client.patch(f"/api/medicines/{med_id}/", {"stockQty": 999}, format="json")
        self.assertEqual(up_res.status_code, status.HTTP_200_OK)
        self.assertEqual(up_res.data["medicine"]["stockQty"], 999)

        del_res = self.client.delete(f"/api/medicines/{med_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertEqual(del_res.data["action"], "deactivated")


class ReportTemplateAPITests(SimpleTestCase):
    """
    Test suite for Report Template REST APIs and JSON storage.
    Uses isolated temporary storage.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.temp_file = Path(self.temp_dir) / "test_report_templates.json"

        from .report_template_storage import ReportTemplateJSONStorage
        import patients.report_template_storage
        from . import views

        self.test_template_storage = ReportTemplateJSONStorage(file_path=self.temp_file)
        self.orig_template_storage = patients.report_template_storage.report_template_storage
        patients.report_template_storage.report_template_storage = self.test_template_storage
        views.report_template_storage = self.test_template_storage

        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        import patients.report_template_storage
        from . import views
        patients.report_template_storage.report_template_storage = self.orig_template_storage
        views.report_template_storage = self.orig_template_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_get_templates_list(self):
        """Test retrieving seeded report templates."""
        res = self.client.get("/api/report-templates/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertGreaterEqual(res.data["count"], 5)

    def test_search_template_by_name(self):
        """Test searching templates by name."""
        res = self.client.get("/api/report-templates/?search=Doppler")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(res.data["templates"]) >= 1)
        self.assertIn("COLOR DOPPLER", res.data["templates"][0]["templateName"])

    def test_create_template_success(self):
        """Test creating a new template."""
        payload = {
            "groupName": "Sonography",
            "templateName": "KUB & PELVIS ULTRASOUND",
            "reportHeader": "ULTRASOUND EXAMINATION OF KUB & PELVIS",
            "department": "Radiology",
            "details": "Both kidneys normal. Bladder normal. No calculus.",
            "status": "active"
        }
        res = self.client.post("/api/report-templates/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        tpl = res.data["template"]
        self.assertEqual(tpl["templateName"], "KUB & PELVIS ULTRASOUND")
        self.assertTrue(tpl["id"].startswith("TPL-"))

    def test_create_template_validation_empty_details(self):
        """Test validation rejects empty details."""
        payload = {
            "groupName": "Sonography",
            "templateName": "Test Template",
            "details": "   "
        }
        res = self.client.post("/api/report-templates/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("details", res.data["details"])

    def test_update_and_deactivate_template(self):
        """Test updating template header and deactivating it."""
        res = self.client.get("/api/report-templates/")
        first_tpl = res.data["templates"][0]
        tpl_id = first_tpl["id"]

        up_res = self.client.patch(f"/api/report-templates/{tpl_id}/", {"reportHeader": "UPDATED HEADER"}, format="json")
        self.assertEqual(up_res.status_code, status.HTTP_200_OK)
        self.assertEqual(up_res.data["template"]["reportHeader"], "UPDATED HEADER")

        del_res = self.client.delete(f"/api/report-templates/{tpl_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertEqual(del_res.data["action"], "deactivated")


class EchoReportModuleAPITests(SimpleTestCase):
    """
    Test suite for Echo (Echocardiography) Report JSON storage and REST API endpoints.
    Uses isolated temporary storage files to ensure test isolation.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.temp_patients_file = Path(self.temp_dir) / "test_patients.json"
        self.temp_echo_file = Path(self.temp_dir) / "test_echo_reports.json"

        # Create a test patient storage and seed a patient
        from .storage import PatientJSONStorage
        self.patient_storage = PatientJSONStorage(file_path=self.temp_patients_file)
        self.test_patient = self.patient_storage.create({
            "firstName": "Sanjay",
            "lastName": "Patel",
            "age": "45",
            "sex": "Male",
            "mobile": "9825012345",
            "hospitalDoctor": "Dr. Nilesh Mahale",
            "referenceBy": "DR. NIKUNJ VITHALANI"
        })

        # Initialize Echo Report storage with custom file
        from .echo_report_storage import EchoReportJSONStorage
        self.echo_storage = EchoReportJSONStorage(file_path=self.temp_echo_file)
        self.echo_storage.patient_storage = self.patient_storage

        # Patch the views' storage instance
        from . import views
        self.orig_echo_storage = views.echo_report_storage
        views.echo_report_storage = self.echo_storage

        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        from . import views
        views.echo_report_storage = self.orig_echo_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_list_echo_reports(self):
        """Test GET /api/echo-reports/ returns seeded reports."""
        res = self.client.get("/api/echo-reports/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertGreaterEqual(res.data["count"], 2)

    def test_create_echo_report_success(self):
        """Test POST /api/echo-reports/ creates report for existing patient."""
        payload = {
            "uhid": self.test_patient["uhid"],
            "reportDate": "2026-11-03",
            "referredBy": "DR. NIKUNJ VITHALANI",
            "c_o": "Dyspnea on moderate exertion",
            "mitralValve": "Normal",
            "aorticValve": "Normal",
            "lvef": "60%",
            "septum": "10",
            "pWall": "9",
            "lvidd": "48",
            "lvids": "31",
            "dopplerStudy": "Normal diastolic filling",
            "conclusion": "Normal study. Preserved ejection fraction.",
            "consultantDr": "Dr. Nilesh Mahale",
            "status": "Draft"
        }
        res = self.client.post("/api/echo-reports/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        rep = res.data["report"]
        self.assertEqual(rep["uhid"], self.test_patient["uhid"])
        self.assertEqual(rep["patientName"], "Sanjay Patel")
        self.assertEqual(rep["lvef"], 60)
        self.assertEqual(rep["status"], "Draft")
        self.assertTrue(rep["id"].startswith("ECHO-"))

    def test_create_echo_report_fails_for_nonexistent_patient(self):
        """Test creating report for unknown patient is rejected."""
        payload = {
            "uhid": "UHID-9999",
            "conclusion": "Should fail because patient does not exist"
        }
        res = self.client.post("/api/echo-reports/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.data["success"])
        self.assertIn("does not exist", res.data["error"])

    def test_update_draft_echo_report(self):
        """Test updating fields on a draft report."""
        # Create draft first
        created = self.echo_storage.create({
            "uhid": self.test_patient["uhid"],
            "conclusion": "Initial impression",
            "status": "Draft"
        })
        rep_id = created["id"]

        up_res = self.client.put(
            f"/api/echo-reports/{rep_id}/",
            {"conclusion": "Updated revised impression", "lvef": "65%"},
            format="json"
        )
        self.assertEqual(up_res.status_code, status.HTTP_200_OK)
        self.assertEqual(up_res.data["report"]["conclusion"], "Updated revised impression")
        self.assertEqual(up_res.data["report"]["lvef"], 65)

    def test_finalize_report_locks_editing(self):
        """Test finalization locks report from accidental editing."""
        created = self.echo_storage.create({
            "uhid": self.test_patient["uhid"],
            "conclusion": "Final finding",
            "status": "Draft"
        })
        rep_id = created["id"]

        # Finalize
        fin_res = self.client.post(f"/api/echo-reports/{rep_id}/finalize/", {"finalizedBy": "Dr. Nilesh Mahale"}, format="json")
        self.assertEqual(fin_res.status_code, status.HTTP_200_OK)
        self.assertEqual(fin_res.data["report"]["status"], "Finalized")
        self.assertIsNotNone(fin_res.data["report"]["finalizedAt"])

        # Attempt edit without amendment flag -> should fail
        err_res = self.client.put(f"/api/echo-reports/{rep_id}/", {"conclusion": "Accidental edit"}, format="json")
        self.assertEqual(err_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("locked from modification", err_res.data["error"])

        # Edit with explicit allow_finalized_edit -> should succeed
        ok_res = self.client.put(
            f"/api/echo-reports/{rep_id}/",
            {"conclusion": "Authorized amendment", "allow_finalized_edit": True},
            format="json"
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_res.data["report"]["conclusion"], "Authorized amendment")

    def test_delete_echo_report(self):
        """Test deleting an echo report."""
        created = self.echo_storage.create({
            "uhid": self.test_patient["uhid"],
            "status": "Draft"
        })
        rep_id = created["id"]

        del_res = self.client.delete(f"/api/echo-reports/{rep_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertTrue(del_res.data["success"])

        # Check it is gone
        get_res = self.client.get(f"/api/echo-reports/{rep_id}/")
        self.assertEqual(get_res.status_code, status.HTTP_404_NOT_FOUND)


class DomainRepositoriesAndWorkflowsTestCase(SimpleTestCase):
    """
    Test suite for relational domain repositories, IPD admissions,
    bed occupancy tracking, discharges, returning patient visits, and certificates.
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

    def tearDown(self):
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_department_crud(self):
        """Test department listing, creation, and search."""
        res = self.client.get("/api/departments/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreater(len(res.data["departments"]), 0)

        # Create new department
        new_dep = {
            "name": "Neurology",
            "code": "NEURO",
            "head_doctor": "Dr. Nilesh Mahale",
            "extension": "108"
        }
        create_res = self.client.post("/api/departments/", new_dep, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        dep_id = create_res.data["item"]["id"]
        self.assertTrue(dep_id.startswith("DEP-"))

        # Search for created department
        search_res = self.client.get("/api/departments/?search=Neurology")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(search_res.data["departments"]), 1)
        self.assertEqual(search_res.data["departments"][0]["code"], "NEURO")

    def test_bed_allocation_and_release(self):
        """Test bed allocation and release lifecycle."""
        # Check initial vacant beds
        beds_res = self.client.get("/api/beds/")
        self.assertEqual(beds_res.status_code, status.HTTP_200_OK)
        self.assertGreater(len(beds_res.data["beds"]), 0)

        # Allocate bed
        alloc_res = self.client.post("/api/beds/GEN-02/allocate/", {"admission_id": "ADM-TEST-01", "patient_id": "UHID-1022"}, format="json")
        self.assertEqual(alloc_res.status_code, status.HTTP_200_OK)
        self.assertEqual(alloc_res.data["bed"]["status"], "Occupied")

        # Release bed
        rel_res = self.client.post("/api/beds/GEN-02/release/", format="json")
        self.assertEqual(rel_res.status_code, status.HTTP_200_OK)
        self.assertEqual(rel_res.data["bed"]["status"], "Vacant")

    def test_admission_and_discharge_lifecycle(self):
        """Test patient admission occupies bed and discharge frees the bed."""
        # 1. Admit patient
        admission_payload = {
            "uhid": "UHID-1023",
            "patient_name": "TestBillPatient",
            "age": "33",
            "gender": "Male",
            "bed_number": "SEMI-102",
            "ward_name": "1st Floor East",
            "room_type": "Semi-Private Room",
            "admitting_doctor": "Dr. Nilesh Mahale",
            "provisional_diagnosis": "Dengue Fever with thrombocytopenia",
            "initial_deposit": 10000.0,
        }
        adm_res = self.client.post("/api/admissions/", admission_payload, format="json")
        self.assertEqual(adm_res.status_code, status.HTTP_201_CREATED)
        admission = adm_res.data["admission"]
        adm_id = admission["id"]
        ipd_no = admission["ipd_no"]
        self.assertTrue(ipd_no.startswith("IPD-2026-"))

        # Verify bed is marked Occupied
        bed_check = self.client.get("/api/beds/?search=SEMI-102")
        self.assertEqual(bed_check.status_code, status.HTTP_200_OK)
        self.assertEqual(bed_check.data["beds"][0]["status"], "Occupied")

        # 2. Discharge patient
        discharge_payload = {
            "admission_id": adm_id,
            "ipd_no": ipd_no,
            "uhid": "UHID-1023",
            "patient_name": "TestBillPatient",
            "bed_number": "SEMI-102",
            "final_diagnosis": "Dengue Fever - Recovered",
            "condition_on_discharge": "Recovered",
            "treatment_summary": "IV fluids, antipyretics, platelet monitoring",
            "discharging_doctor_name": "Dr. Nilesh Mahale",
        }
        dis_res = self.client.post("/api/discharges/", discharge_payload, format="json")
        self.assertEqual(dis_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(dis_res.data["discharge"]["discharge_no"].startswith("DIS-2026-"))

        # Verify bed is automatically marked Vacant
        bed_check2 = self.client.get("/api/beds/?search=SEMI-102")
        self.assertEqual(bed_check2.data["beds"][0]["status"], "Vacant")

    def test_returning_patient_longitudinal_visits(self):
        """Test returning patient can record multiple visits linked to same UHID."""
        uhid = "UHID-1023"
        # Record visit 2
        visit_payload = {
            "patient_name": "TestBillPatient",
            "doctor": "Dr. Nilesh Mahale",
            "visit_type": "Follow-up Consultation",
            "chief_complaint": "Follow-up post fever, no active symptoms",
            "vitals": {"bp": "120/80", "pulse": "72", "temp": "98.2"}
        }
        vis_res = self.client.post(f"/api/patients/{uhid}/visits/", visit_payload, format="json")
        self.assertEqual(vis_res.status_code, status.HTTP_201_CREATED)
        new_visit = vis_res.data["visit"]
        self.assertEqual(new_visit["uhid"], uhid)
        self.assertGreaterEqual(new_visit["visit_no"], 2)

        # Retrieve visits for patient
        get_visits = self.client.get(f"/api/patients/{uhid}/visits/")
        self.assertEqual(get_visits.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(get_visits.data["count"], 2)

    def test_investigation_and_certificate_records(self):
        """Test creating and retrieving lab investigation orders and medical certificates."""
        # Lab investigation
        inv_payload = {
            "uhid": "UHID-1023",
            "patient_name": "TestBillPatient",
            "doctor_name": "Dr. Nilesh Mahale",
            "test_name": "Serum Creatinine",
            "category": "Biochemistry",
            "sample_status": "Processing",
            "lab_id": "LAB-201",
        }
        inv_res = self.client.post("/api/investigations/", inv_payload, format="json")
        self.assertEqual(inv_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(inv_res.data["item"]["id"].startswith("INV-"))

        # Medical Certificate
        cert_payload = {
            "cert_type": "MEDICAL",
            "uhid": "UHID-1023",
            "patient_name": "TestBillPatient",
            "age": "33",
            "gender": "Male",
            "diagnosis": "Viral Pyrexia",
            "rest_from": "2026-11-12",
            "rest_to": "2026-11-15",
            "doctor_name": "Dr. Nilesh Mahale",
        }
        cert_res = self.client.post("/api/certificates/", cert_payload, format="json")
        self.assertEqual(cert_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(cert_res.data["item"]["id"].startswith("CERT-"))

    def test_accounts_kpi_and_transaction_endpoints(self):
        """Test accounts financial summary, KPI calculations, and transaction ledgers."""
        # 1. Accounts Summary
        res = self.client.get("/api/accounts/summary/?period=all")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertIn("financial_totals", res.data)
        self.assertIn("bed_metrics", res.data)
        self.assertIn("patient_metrics", res.data)
        self.assertIn("total_billed", res.data["financial_totals"])
        self.assertIn("occupancy_rate_percent", res.data["bed_metrics"])

        # 2. Accounts Transactions Ledger
        ledger_res = self.client.get("/api/accounts/transactions/?period=all&page=1&page_size=10")
        self.assertEqual(ledger_res.status_code, status.HTTP_200_OK)
        self.assertTrue(ledger_res.data["success"])
        self.assertIn("transactions", ledger_res.data)
        self.assertIn("total_count", ledger_res.data)
        self.assertIn("total_pages", ledger_res.data)

    def test_rbac_auth_and_demo_requests(self):
        """Test authentication, roles listing, and demo requests lead submission."""
        # 1. Roles list
        roles_res = self.client.get("/api/roles/")
        self.assertEqual(roles_res.status_code, status.HTTP_200_OK)
        self.assertTrue(roles_res.data["success"])
        self.assertGreaterEqual(len(roles_res.data["roles"]), 1)

        # 2. Demo request lead submission
        demo_payload = {
            "hospital_name": "Apex Heart & Multispecialty Hospital",
            "contact_person": "Dr. Rajesh Shah",
            "email": "dr.rajesh@apexheart.org",
            "phone": "9825123456",
            "institution_type": "Multispecialty Hospital",
            "bed_capacity": "150-300 Beds",
            "preferred_date": "2026-12-05",
            "notes": "Interested in Cath Lab & IPD Billing integration"
        }
        demo_res = self.client.post("/api/demo-requests/", demo_payload, format="json")
        self.assertEqual(demo_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(demo_res.data["success"])
        self.assertTrue(demo_res.data["enquiry_id"].startswith("ENQ-"))
        self.assertIn("message", demo_res.data)

    def test_rbac_role_management_lifecycle(self):
        """Test creating, reading, updating permissions matrix, and deleting custom roles."""
        role_id = f"test_role_{uuid.uuid4().hex[:6]}"
        payload = {
            "id": role_id,
            "name": "Quality Assurance Auditor",
            "description": "Reviews clinical adherence and billing audits",
            "permissions": {
                "patient_registration": {"access": True, "view": True, "create": False, "edit": False, "delete": False, "print": True, "export": False},
                "accounts": {"access": True, "view": True, "create": False, "edit": False, "delete": False, "print": True, "export": True}
            }
        }
        # Create role
        create_res = self.client.post("/api/roles/", payload, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.data["role"]["id"], role_id)

        # Get role details
        get_res = self.client.get(f"/api/roles/{role_id}/")
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data["role"]["name"], "Quality Assurance Auditor")

        # Update role permissions
        update_payload = {
            "description": "Updated auditor description",
            "permissions": {
                "patient_registration": {"access": True, "view": True, "create": True, "edit": False, "delete": False, "print": True, "export": True}
            }
        }
        update_res = self.client.put(f"/api/roles/{role_id}/", update_payload, format="json")
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertEqual(update_res.data["role"]["description"], "Updated auditor description")

        # System role deletion protection check
        sys_del_res = self.client.delete("/api/roles/super_admin/")
        self.assertEqual(sys_del_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Delete custom role
        del_res = self.client.delete(f"/api/roles/{role_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertTrue(del_res.data["success"])

    def test_user_management_pbkdf2_security_and_auth(self):
        """Test staff user creation with PBKDF2 hashing, authentication, status toggle, and audit logging."""
        username = f"test_staff_{uuid.uuid4().hex[:6]}"
        user_payload = {
            "username": username,
            "full_name": "Test Clinical Nurse",
            "email": f"{username}@mixuhospital.com",
            "phone": "+91 98765 99999",
            "role_id": "doctor",
            "password": "SecurePassword@123",
            "department": "Intensive Care Unit"
        }
        create_res = self.client.post("/api/users/", user_payload, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["success"])
        self.assertNotIn("password_hash", create_res.data["user"], "Password hash must never be returned in API response")
        user_id = create_res.data["user"]["id"]

        # Duplicate username prevention
        dup_res = self.client.post("/api/users/", user_payload, format="json")
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Authenticate with correct password
        login_res = self.client.post("/api/auth/login/", {"username": username, "password": "SecurePassword@123"}, format="json")
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertTrue(login_res.data["success"])
        self.assertTrue(login_res.data["token"].startswith("MXU-"))
        self.assertEqual(login_res.data["user"]["username"], username)

        # Authenticate with wrong password -> 401
        bad_login_res = self.client.post("/api/auth/login/", {"username": username, "password": "WrongPassword"}, format="json")
        self.assertEqual(bad_login_res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Deactivate user
        deactivate_res = self.client.put(f"/api/users/{user_id}/", {"is_active": False}, format="json")
        self.assertEqual(deactivate_res.status_code, status.HTTP_200_OK)
        self.assertFalse(deactivate_res.data["user"]["is_active"])

        # Deactivated user login blocked -> 403
        blocked_login_res = self.client.post("/api/auth/login/", {"username": username, "password": "SecurePassword@123"}, format="json")
        self.assertEqual(blocked_login_res.status_code, status.HTTP_403_FORBIDDEN)

        # Verify audit logs captured events
        audit_res = self.client.get("/api/audit-logs/")
        self.assertEqual(audit_res.status_code, status.HTTP_200_OK)
        self.assertTrue(audit_res.data["success"])
        self.assertGreaterEqual(len(audit_res.data["logs"]), 1)

        # Clean up test user
        del_user_res = self.client.delete(f"/api/users/{user_id}/")
        self.assertEqual(del_user_res.status_code, status.HTTP_200_OK)


class PatientReferenceAndReportsFilterAPITests(SimpleTestCase):
    """
    Isolated tests for Reference By persistence/search, Asia/Kolkata registered_date filter,
    Reports filter (has_reports, report_type), /api/patients/reports-summary/, and /api/patients/<id>/reports/.
    """

    def setUp(self):
        from datetime import datetime
        from zoneinfo import ZoneInfo
        from . import views
        from .echo_report_storage import EchoReportJSONStorage
        from .repositories import (
            InvestigationRepository,
            DischargeRepository,
            CertificateRepository,
        )

        self.temp_dir = tempfile.mkdtemp()
        self.temp_patients = Path(self.temp_dir) / "patients.json"
        self.temp_echo = Path(self.temp_dir) / "echo_reports.json"
        self.temp_inv = Path(self.temp_dir) / "investigations.json"
        self.temp_dis = Path(self.temp_dir) / "discharges.json"
        self.temp_cert = Path(self.temp_dir) / "certificates.json"

        self.patient_storage = PatientJSONStorage(file_path=self.temp_patients)
        self.echo_storage = EchoReportJSONStorage(file_path=self.temp_echo)
        self.echo_storage.patient_storage = self.patient_storage
        self.inv_repo = InvestigationRepository(self.temp_inv)
        self.dis_repo = DischargeRepository(self.temp_dis)
        self.cert_repo = CertificateRepository(self.temp_cert)

        # Clear default seed rows in isolated temp repos
        for rec in self.inv_repo.get_all():
            self.inv_repo.delete(rec["id"], hard=True)
        for rec in self.dis_repo.get_all():
            self.dis_repo.delete(rec["id"], hard=True)
        for rec in self.cert_repo.get_all():
            self.cert_repo.delete(rec["id"], hard=True)

        from . import views
        from . import repositories

        self.orig_storage = views.storage
        self.orig_echo = views.echo_report_storage
        self.orig_inv = repositories.investigation_repo
        self.orig_dis = repositories.discharge_repo
        self.orig_cert = repositories.certificate_repo

        views.storage = self.patient_storage
        views.echo_report_storage = self.echo_storage
        repositories.investigation_repo = self.inv_repo
        repositories.discharge_repo = self.dis_repo
        repositories.certificate_repo = self.cert_repo

        self.today_ist = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%Y-%m-%d")
        self.client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.client, self.temp_dir)

        # Seed 2 patients: one registered today with Echo + Inv, one historical without reports
        self.today_patient = self.patient_storage.create({
            "firstName": "Aarav",
            "lastName": "Mehta",
            "age": "36",
            "sex": "Male",
            "mobile": "9876500111",
            "hospitalDoctor": "Dr. NILESH MAHALE",
            "referenceBy": "City Heart Foundation",
        })
        self.old_patient = self.patient_storage.create({
            "firstName": "Kavita",
            "lastName": "Joshi",
            "age": "52",
            "sex": "Female",
            "mobile": "9876500222",
            "hospitalDoctor": "Dr. SHARMA",
            "ref_by": "Legacy Clinic Surat",
        })

        # Force old_patient createdAt to an older date in isolated JSON
        pdata = self.patient_storage._read_data()
        for r in pdata["patients"]:
            if r["uhid"] == self.old_patient["uhid"]:
                r["createdAt"] = "2026-01-15T10:00:00+05:30"
        self.patient_storage._write_atomically(pdata)

        # Clear seeded defaults in echo storage and add a linked Echo report for today_patient
        self.echo_storage._write_atomically({
            "echo_reports": [
                {
                    "id": "ECHO-TEST-1",
                    "uhid": self.today_patient["uhid"],
                    "patientName": "Aarav Mehta",
                    "reportDate": self.today_ist,
                    "c_o": "Chest discomfort",
                    "conclusion": "Normal LV systolic function",
                    "consultantDr": "Dr. NILESH MAHALE",
                    "status": "Final",
                }
            ]
        })
        self.inv_repo.create({
            "uhid": self.today_patient["uhid"],
            "patient_id": self.today_patient["uhid"],
            "test_name": "Lipid Profile",
            "order_date": self.today_ist,
            "sample_status": "Completed",
        })

    def tearDown(self):
        from . import views
        from . import repositories
        views.storage = self.orig_storage
        views.echo_report_storage = self.orig_echo
        repositories.investigation_repo = self.orig_inv
        repositories.discharge_repo = self.orig_dis
        repositories.certificate_repo = self.orig_cert
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_reference_by_create_update_and_search(self):
        create_res = self.client.post(
            "/api/patients/",
            {
                "firstName": "Rohan",
                "lastName": "Desai",
                "age": "29",
                "sex": "Male",
                "mobile": "9876500333",
                "hospitalDoctor": "Dr. NILESH MAHALE",
                "referenceBy": "Sunshine Hospital Trust",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        created = create_res.data["patient"]
        self.assertEqual(created["referenceBy"], "Sunshine Hospital Trust")

        # Search by referenceBy text
        search_res = self.client.get("/api/patients/?search=Sunshine")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(search_res.data["count"], 1)
        self.assertEqual(search_res.data["patients"][0]["uhid"], created["uhid"])

        # Update referenceBy
        upd_res = self.client.put(
            f"/api/patients/{created['uhid']}/",
            {"referenceBy": "Dr. Anand Shah Clinic"},
            format="json",
        )
        self.assertEqual(upd_res.status_code, status.HTTP_200_OK)
        self.assertEqual(upd_res.data["patient"]["referenceBy"], "Dr. Anand Shah Clinic")

    def test_registered_date_ist_and_reports_filters(self):
        # Today IST filter must return only today_patient
        today_res = self.client.get(f"/api/patients/?registered_date={self.today_ist}")
        self.assertEqual(today_res.status_code, status.HTTP_200_OK)
        uhids_today = [p["uhid"] for p in today_res.data["patients"]]
        self.assertIn(self.today_patient["uhid"], uhids_today)
        self.assertNotIn(self.old_patient["uhid"], uhids_today)

        # has_reports=true and has_reports=false
        with_rep = self.client.get("/api/patients/?has_reports=true")
        self.assertEqual(with_rep.status_code, status.HTTP_200_OK)
        self.assertEqual([p["uhid"] for p in with_rep.data["patients"]], [self.today_patient["uhid"]])

        without_rep = self.client.get("/api/patients/?has_reports=false")
        self.assertEqual(without_rep.status_code, status.HTTP_200_OK)
        self.assertEqual([p["uhid"] for p in without_rep.data["patients"]], [self.old_patient["uhid"]])

        # report_type=echo vs discharge
        echo_res = self.client.get("/api/patients/?report_type=echo")
        self.assertEqual(echo_res.data["count"], 1)
        dis_res = self.client.get("/api/patients/?report_type=discharge")
        self.assertEqual(dis_res.data["count"], 0)

    def test_reports_summary_and_patient_reports_endpoints(self):
        sum_res = self.client.get("/api/patients/reports-summary/")
        self.assertEqual(sum_res.status_code, status.HTTP_200_OK)
        self.assertTrue(sum_res.data["success"])
        bucket = sum_res.data["summary"][self.today_patient["uhid"].upper()]
        self.assertEqual(bucket["echo"], 1)
        self.assertEqual(bucket["investigation"], 1)
        self.assertEqual(bucket["total"], 2)

        rep_res = self.client.get(f"/api/patients/{self.today_patient['uhid']}/reports/")
        self.assertEqual(rep_res.status_code, status.HTTP_200_OK)
        self.assertTrue(rep_res.data["success"])
        self.assertEqual(rep_res.data["count"], 2)
        self.assertEqual(rep_res.data["counts"]["echo"], 1)
        self.assertEqual(rep_res.data["counts"]["investigation"], 1)
        categories = {r["category"] for r in rep_res.data["reports"]}
        self.assertEqual(categories, {"echo", "investigation"})


class SecurityAndRBACEnforcementTests(SimpleTestCase):
    """
    White-box security & RBAC verification tests covering SEC-01 through SEC-08:
    - Fail-closed 401 enforcement for unauthenticated requests
    - Stateful session token verification & revocation (logout, deactivation, password reset)
    - Strict role-level 403 authorization boundaries & privilege escalation blocks
    - Authenticated identity binding in /api/auth/me/ (no query-param spoofing)
    """

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.admin_client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.admin_client, self.temp_dir)
        self.anon_client = APIClient()

        # Patch patient storage so patient POST in receptionist test stays isolated
        from . import views
        self.orig_patient_storage = views.storage
        views.storage = PatientJSONStorage(file_path=Path(self.temp_dir) / "patients.json")

        # Create receptionist, doctor, and hospital_admin users
        for uname, role_id in [
            ("sec_recep", "receptionist"),
            ("sec_doc", "doctor"),
            ("sec_hadmin", "hospital_admin"),
        ]:
            res = self.admin_client.post(
                "/api/users/",
                {
                    "username": uname,
                    "full_name": f"Test {uname}",
                    "password": "Password@123",
                    "role_id": role_id,
                },
                format="json",
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def tearDown(self):
        from . import views
        views.storage = self.orig_patient_storage
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def _login_client(self, username: str, password: str = "Password@123") -> tuple:
        c = APIClient()
        res = c.post("/api/auth/login/", {"username": username, "password": password}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token = res.data["token"]
        c.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return c, token, res.data["user"]["id"]

    def test_unauthenticated_endpoints_fail_closed_401(self):
        protected_gets = [
            "/api/patients/",
            "/api/users/",
            "/api/roles/",
            "/api/accounts/summary/",
            "/api/audit-logs/",
            "/api/auth/me/",
            "/api/bills/",
            "/api/admissions/",
        ]
        for url in protected_gets:
            res = self.anon_client.get(url)
            self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED, f"Expected 401 on {url}, got {res.status_code}")

        # Public endpoints remain accessible without token
        self.assertEqual(self.anon_client.get("/api/health/").status_code, status.HTTP_200_OK)
        self.assertEqual(self.anon_client.get("/api/auth/setup-status/").status_code, status.HTTP_200_OK)

    def test_role_boundaries_and_privilege_escalation_blocked(self):
        recep_client, _, _ = self._login_client("sec_recep")
        doc_client, _, _ = self._login_client("sec_doc")
        hadmin_client, _, hadmin_uid = self._login_client("sec_hadmin")

        # Receptionist can read & create patients, cannot view accounts or manage users/audit logs
        self.assertEqual(recep_client.get("/api/patients/").status_code, status.HTTP_200_OK)
        self.assertEqual(recep_client.get("/api/accounts/summary/").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(recep_client.post("/api/users/", {"username": "x", "full_name": "x", "password": "Password@123"}, format="json").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(recep_client.get("/api/audit-logs/").status_code, status.HTTP_403_FORBIDDEN)

        # Doctor cannot create users or alter super_admin role
        self.assertEqual(doc_client.post("/api/users/", {"username": "x", "full_name": "x", "password": "Password@123"}, format="json").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(doc_client.put("/api/roles/super_admin/", {"description": "hijack"}, format="json").status_code, status.HTTP_403_FORBIDDEN)

        # /api/auth/me/ cannot be spoofed via ?username= query param
        me_res = doc_client.get("/api/auth/me/?username=test_super_admin")
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["user"]["username"], "sec_doc")

        # Hospital admin cannot escalate self or new user to super_admin
        esc_create = hadmin_client.post(
            "/api/users/",
            {"username": "rogue_super", "full_name": "Rogue", "password": "Password@123", "role_id": "super_admin"},
            format="json",
        )
        self.assertEqual(esc_create.status_code, status.HTTP_403_FORBIDDEN)

        esc_self = hadmin_client.put(
            f"/api/users/{hadmin_uid}/",
            {"role_id": "super_admin"},
            format="json",
        )
        self.assertEqual(esc_self.status_code, status.HTTP_403_FORBIDDEN)

    def test_logout_deactivation_and_password_reset_revoke_sessions(self):
        doc_client, doc_token, doc_uid = self._login_client("sec_doc")
        self.assertEqual(doc_client.get("/api/auth/me/").status_code, status.HTTP_200_OK)

        # Logout revokes current token immediately
        out_res = doc_client.post("/api/auth/logout/")
        self.assertEqual(out_res.status_code, status.HTTP_200_OK)
        self.assertEqual(doc_client.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)

        # Re-login and deactivate -> existing session immediately invalid (401)
        doc_client2, _, _ = self._login_client("sec_doc")
        deact = self.admin_client.put(f"/api/users/{doc_uid}/", {"is_active": False}, format="json")
        self.assertEqual(deact.status_code, status.HTTP_200_OK)
        self.assertEqual(doc_client2.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)

        # Reactivate, login, reset password -> prior session revoked (401)
        self.admin_client.put(f"/api/users/{doc_uid}/", {"is_active": True}, format="json")
        doc_client3, _, _ = self._login_client("sec_doc")
        self.admin_client.put(f"/api/users/{doc_uid}/", {"password": "NewPassword@123"}, format="json")
        self.assertEqual(doc_client3.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)

        # Last active super_admin cannot be deactivated or deleted
        self.assertEqual(self.admin_client.put("/api/users/USR-TEST-ADMIN/", {"is_active": False}, format="json").status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(self.admin_client.delete("/api/users/USR-TEST-ADMIN/").status_code, status.HTTP_400_BAD_REQUEST)


class EnterpriseWorkflowsAndRolesTests(SimpleTestCase):
    """
    Isolated tests for ISS-P1-01 & ISS-P1-03:
    - 10 enterprise roles seeded cleanly with landing_route & hospital_admin separation
    - Appointments & OPD sequential daily token queue
    - Pharmacy dispensing with atomic stockQty deduction & negative/over-stock prevention
    - Nursing station vitals/MAR charting & status transitions
    - Lab investigation sample collection -> result entry -> verification transitions
    """

    def setUp(self):
        from .medicine_storage import MedicineJSONStorage
        import patients.medicine_storage
        from .repositories import (
            AppointmentRepository,
            PharmacyDispenseRepository,
            NursingTaskRepository,
            InvestigationRepository,
        )
        from . import domain_views, views

        self.temp_dir = tempfile.mkdtemp()
        self.admin_client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.admin_client, self.temp_dir)

        self.med_storage = MedicineJSONStorage(file_path=Path(self.temp_dir) / "medicines.json")
        self.orig_med_storage = patients.medicine_storage.medicine_storage
        self.orig_views_med = views.medicine_storage
        patients.medicine_storage.medicine_storage = self.med_storage
        views.medicine_storage = self.med_storage

        self.appt_repo = AppointmentRepository(Path(self.temp_dir) / "appointments.json")
        self.dispense_repo = PharmacyDispenseRepository(Path(self.temp_dir) / "pharmacy_dispenses.json")
        self.nursing_repo = NursingTaskRepository(Path(self.temp_dir) / "nursing_tasks.json")
        self.inv_repo = InvestigationRepository(Path(self.temp_dir) / "investigations.json")

        self.orig_appt_repo = domain_views.AppointmentListCreateView.repo
        self.orig_appt_det = domain_views.AppointmentDetailView.repo
        self.orig_disp_repo = domain_views.PharmacyDispenseListCreateView.repo
        self.orig_nrs_repo = domain_views.NursingTaskListCreateView.repo
        self.orig_nrs_det = domain_views.NursingTaskDetailView.repo
        self.orig_inv_repo = domain_views.InvestigationListCreateView.repo
        self.orig_inv_det = domain_views.InvestigationDetailView.repo

        domain_views.AppointmentListCreateView.repo = self.appt_repo
        domain_views.AppointmentDetailView.repo = self.appt_repo
        domain_views.PharmacyDispenseListCreateView.repo = self.dispense_repo
        domain_views.NursingTaskListCreateView.repo = self.nursing_repo
        domain_views.NursingTaskDetailView.repo = self.nursing_repo
        domain_views.InvestigationListCreateView.repo = self.inv_repo
        domain_views.InvestigationDetailView.repo = self.inv_repo

        for uname, role_id in [
            ("wf_recep", "receptionist"),
            ("wf_doc", "doctor"),
            ("wf_nurse", "nurse"),
            ("wf_pharm", "pharmacist"),
            ("wf_lab", "lab_technician"),
            ("wf_hadmin", "hospital_admin"),
        ]:
            res = self.admin_client.post(
                "/api/users/",
                {
                    "username": uname,
                    "full_name": f"Workflow {uname}",
                    "password": "Password@123",
                    "role_id": role_id,
                },
                format="json",
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def tearDown(self):
        import patients.medicine_storage
        from . import domain_views, views

        patients.medicine_storage.medicine_storage = self.orig_med_storage
        views.medicine_storage = self.orig_views_med
        domain_views.AppointmentListCreateView.repo = self.orig_appt_repo
        domain_views.AppointmentDetailView.repo = self.orig_appt_det
        domain_views.PharmacyDispenseListCreateView.repo = self.orig_disp_repo
        domain_views.NursingTaskListCreateView.repo = self.orig_nrs_repo
        domain_views.NursingTaskDetailView.repo = self.orig_nrs_det
        domain_views.InvestigationListCreateView.repo = self.orig_inv_repo
        domain_views.InvestigationDetailView.repo = self.orig_inv_det
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def _login(self, username: str) -> APIClient:
        c = APIClient()
        res = c.post("/api/auth/login/", {"username": username, "password": "Password@123"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        c.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['token']}")
        return c

    def test_ten_roles_and_hospital_admin_rbac_separation(self):
        roles_res = self.admin_client.get("/api/roles/")
        self.assertEqual(roles_res.status_code, status.HTTP_200_OK)
        role_ids = {r["id"] for r in roles_res.data["roles"]}
        expected_roles = {
            "super_admin", "hospital_admin", "doctor", "receptionist",
            "nurse", "pharmacist", "lab_technician", "billing_cashier", "accountant", "it_admin",
        }
        self.assertTrue(expected_roles.issubset(role_ids))
        self.assertGreaterEqual(len(roles_res.data["all_pages"]), 57)

        hadmin = self._login("wf_hadmin")
        # Hospital Admin can read roles for User Management dropdown, but CANNOT create/modify/delete roles_permissions policies
        self.assertEqual(hadmin.get("/api/roles/").status_code, status.HTTP_200_OK)
        self.assertEqual(hadmin.post("/api/roles/", {"name": "Rogue Admin"}, format="json").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(hadmin.put("/api/roles/doctor/", {"description": "Tampered"}, format="json").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(hadmin.get("/api/audit-logs/").status_code, status.HTTP_200_OK)

    def test_appointments_sequential_token_and_rbac(self):
        recep = self._login("wf_recep")
        doc = self._login("wf_doc")
        pharm = self._login("wf_pharm")

        # Pharmacist forbidden on /api/appointments/
        self.assertEqual(pharm.get("/api/appointments/").status_code, status.HTTP_403_FORBIDDEN)

        a1 = recep.post(
            "/api/appointments/",
            {"uhid": "UHID-2001", "patient_name": "Kiran Rao", "doctor_name": "Dr. Nilesh Mahale"},
            format="json",
        )
        self.assertEqual(a1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(a1.data["appointment"]["token_no"], "OPD-001")

        a2 = recep.post(
            "/api/appointments/",
            {"uhid": "UHID-2002", "patient_name": "Neha Shah", "doctor_name": "Dr. Nilesh Mahale"},
            format="json",
        )
        self.assertEqual(a2.status_code, status.HTTP_201_CREATED)
        self.assertEqual(a2.data["appointment"]["token_no"], "OPD-002")

        upd = doc.put(f"/api/appointments/{a1.data['appointment']['id']}/", {"status": "Completed"}, format="json")
        self.assertEqual(upd.status_code, status.HTTP_200_OK)
        self.assertEqual(upd.data["item"]["status"], "Completed")

    def test_pharmacy_dispense_atomic_stock_deduction(self):
        pharm = self._login("wf_pharm")
        recep = self._login("wf_recep")

        meds_res = pharm.get("/api/medicines/")
        self.assertEqual(meds_res.status_code, status.HTTP_200_OK)
        med = meds_res.data["medicines"][0]
        orig_stock = int(med["stockQty"])

        # Receptionist cannot dispense
        self.assertEqual(
            recep.post("/api/pharmacy/dispense/", {"patient_name": "X", "items": [{"medicine_id": med["id"], "qty": 1}]}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Over-stock request fails cleanly (400) with zero deduction
        bad_res = pharm.post(
            "/api/pharmacy/dispense/",
            {"patient_name": "Kiran Rao", "items": [{"medicine_id": med["id"], "qty": orig_stock + 99}]},
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid dispense deducts exact stockQty
        ok_res = pharm.post(
            "/api/pharmacy/dispense/",
            {"uhid": "UHID-2001", "patient_name": "Kiran Rao", "items": [{"medicine_id": med["id"], "qty": 5}]},
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(ok_res.data["dispense"]["dispense_no"].startswith("DSP-"))

        updated_med = pharm.get(f"/api/medicines/{med['id']}/").data["medicine"]
        self.assertEqual(int(updated_med["stockQty"]), orig_stock - 5)

    def test_nursing_station_and_lab_queue_workflows(self):
        nurse = self._login("wf_nurse")
        lab = self._login("wf_lab")
        recep = self._login("wf_recep")

        # Nurse charts MAR due task & completes administration
        self.assertEqual(recep.post("/api/nursing-tasks/", {"uhid": "UHID-1"}, format="json").status_code, status.HTTP_403_FORBIDDEN)
        n_res = nurse.post(
            "/api/nursing-tasks/",
            {
                "uhid": "UHID-2001",
                "patient_name": "Kiran Rao",
                "bed_number": "ICU-01",
                "task_type": "MAR",
                "medication_name": "Inj. Ceftriaxone",
                "dose": "1g IV",
                "nurse_name": "Staff Nurse",
                "status": "Due",
            },
            format="json",
        )
        self.assertEqual(n_res.status_code, status.HTTP_201_CREATED)
        tid = n_res.data["item"]["id"]
        adm_res = nurse.put(f"/api/nursing-tasks/{tid}/", {"status": "Administered"}, format="json")
        self.assertEqual(adm_res.status_code, status.HTTP_200_OK)
        self.assertEqual(adm_res.data["item"]["status"], "Administered")

        # Lab collects & completes investigation
        inv_create = lab.post(
            "/api/investigations/",
            {"uhid": "UHID-2001", "patient_name": "Kiran Rao", "test_name": "HbA1c", "sample_status": "Pending"},
            format="json",
        )
        self.assertEqual(inv_create.status_code, status.HTTP_201_CREATED)
        inv_id = inv_create.data["item"]["id"]
        inv_verify = lab.put(
            f"/api/investigations/{inv_id}/",
            {"sample_status": "Completed", "impression": "6.1% - Normal range"},
            format="json",
        )
        self.assertEqual(inv_verify.status_code, status.HTTP_200_OK)
        self.assertEqual(inv_verify.data["item"]["sample_status"], "Completed")


class P2FinanceOperationsAndSystemHealthTests(SimpleTestCase):
    """
    Isolated tests for ISS-P2-01 & ISS-P2-02:
    - IndoorAdmissionRepository admission_no normalization
    - Refund submission vs manager/accountant-only approval authority (403 on cashier)
    - Expense voucher validation & Cashier shift closing drawer variance computation
    - TPA/Insurance claim lifecycle
    - Sanitized JSON backup ZIP export (no sessions.json, no password_hash)
    """

    def setUp(self):
        from .repositories import (
            IndoorAdmissionRepository,
            RefundRequestRepository,
            ExpenseRepository,
            CashierClosingRepository,
            TPAClaimRepository,
        )
        from . import domain_views

        self.temp_dir = tempfile.mkdtemp()
        self.admin_client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.admin_client, self.temp_dir)

        self.adm_repo = IndoorAdmissionRepository(Path(self.temp_dir) / "admissions.json")
        self.rfd_repo = RefundRequestRepository(Path(self.temp_dir) / "refund_requests.json")
        self.exp_repo = ExpenseRepository(Path(self.temp_dir) / "expenses.json")
        self.cls_repo = CashierClosingRepository(Path(self.temp_dir) / "cashier_closings.json")
        self.tpa_repo = TPAClaimRepository(Path(self.temp_dir) / "tpa_claims.json")

        self.orig_rfd = domain_views.RefundRequestListCreateView.repo
        self.orig_rfd_act = domain_views.RefundRequestActionView.repo
        self.orig_exp = domain_views.ExpenseListCreateView.repo
        self.orig_exp_d = domain_views.ExpenseDetailView.repo
        self.orig_cls = domain_views.CashierClosingListCreateView.repo
        self.orig_cls_d = domain_views.CashierClosingDetailView.repo
        self.orig_tpa = domain_views.TPAClaimListCreateView.repo
        self.orig_tpa_d = domain_views.TPAClaimDetailView.repo

        domain_views.RefundRequestListCreateView.repo = self.rfd_repo
        domain_views.RefundRequestActionView.repo = self.rfd_repo
        domain_views.ExpenseListCreateView.repo = self.exp_repo
        domain_views.ExpenseDetailView.repo = self.exp_repo
        domain_views.CashierClosingListCreateView.repo = self.cls_repo
        domain_views.CashierClosingDetailView.repo = self.cls_repo
        domain_views.TPAClaimListCreateView.repo = self.tpa_repo
        domain_views.TPAClaimDetailView.repo = self.tpa_repo

        for uname, role_id in [
            ("p2_cashier", "billing_cashier"),
            ("p2_acc", "accountant"),
            ("p2_it", "it_admin"),
            ("p2_recep", "receptionist"),
        ]:
            res = self.admin_client.post(
                "/api/users/",
                {"username": uname, "full_name": f"P2 {uname}", "password": "Password@123", "role_id": role_id},
                format="json",
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def tearDown(self):
        from . import domain_views
        domain_views.RefundRequestListCreateView.repo = self.orig_rfd
        domain_views.RefundRequestActionView.repo = self.orig_rfd_act
        domain_views.ExpenseListCreateView.repo = self.orig_exp
        domain_views.ExpenseDetailView.repo = self.orig_exp_d
        domain_views.CashierClosingListCreateView.repo = self.orig_cls
        domain_views.CashierClosingDetailView.repo = self.orig_cls_d
        domain_views.TPAClaimListCreateView.repo = self.orig_tpa
        domain_views.TPAClaimDetailView.repo = self.orig_tpa_d
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def _login(self, username: str) -> APIClient:
        c = APIClient()
        res = c.post("/api/auth/login/", {"username": username, "password": "Password@123"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        c.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['token']}")
        return c

    def test_admission_no_normalized_in_repository(self):
        self.adm_repo.admit_patient({"uhid": "UHID-NORM-1", "patient_name": "Norm Test", "bed_number": "GEN-01"})
        rows = self.adm_repo.get_all()
        self.assertGreaterEqual(len(rows), 1)
        self.assertEqual(rows[0]["admission_no"], rows[0]["ipd_no"])

    def test_refund_approval_rbac_expenses_closing_and_tpa_claims(self):
        cashier = self._login("p2_cashier")
        acc = self._login("p2_acc")

        # Cashier submits refund request -> 201
        rfd = cashier.post(
            "/api/refund-requests/",
            {"patient_name": "Aarav Patel", "invoice_no": "OPD2627/6146", "requested_amount": 350.0, "reason": "Duplicate scan charge"},
            format="json",
        )
        self.assertEqual(rfd.status_code, status.HTTP_201_CREATED)
        rfd_id = rfd.data["refund"]["id"]

        # Cashier cannot approve own/any refund -> 403
        self.assertEqual(cashier.post(f"/api/refund-requests/{rfd_id}/approve/", format="json").status_code, status.HTTP_403_FORBIDDEN)

        # Accountant approves refund -> 200
        app = acc.post(f"/api/refund-requests/{rfd_id}/approve/", {"notes": "Verified duplicate entry"}, format="json")
        self.assertEqual(app.status_code, status.HTTP_200_OK)
        self.assertEqual(app.data["refund"]["status"], "Approved")

        # Expense creation & negative validation
        self.assertEqual(acc.post("/api/expenses/", {"description": "Bad", "amount": -10}, format="json").status_code, status.HTTP_400_BAD_REQUEST)
        exp = acc.post("/api/expenses/", {"category": "Utilities", "description": "Monthly Electricity", "amount": 18500}, format="json")
        self.assertEqual(exp.status_code, status.HTTP_201_CREATED)

        # Cashier shift closing variance calculation: 2000 + 5000 - 350 = 6650; actual 6600 -> variance -50
        cls = cashier.post(
            "/api/cashier-closings/",
            {"shift": "Morning", "opening_cash": 2000, "cash_collected": 5000, "upi_collected": 3200, "card_collected": 1000, "total_refunds": 350, "actual_cash_counted": 6600},
            format="json",
        )
        self.assertEqual(cls.status_code, status.HTTP_201_CREATED)
        self.assertEqual(cls.data["closing"]["expected_drawer"], 6650.0)
        self.assertEqual(cls.data["closing"]["variance"], -50.0)

        # TPA claim create & settle
        tpa = acc.post(
            "/api/tpa-claims/",
            {"patient_name": "Meera Nair", "ipd_no": "IPD-2026-0001", "insurance_company": "Star Health", "claimed_amount": 45000, "approved_amount": 40000},
            format="json",
        )
        self.assertEqual(tpa.status_code, status.HTTP_201_CREATED)
        tpa_id = tpa.data["claim"]["id"]
        upd = acc.put(f"/api/tpa-claims/{tpa_id}/", {"status": "Settled"}, format="json")
        self.assertEqual(upd.status_code, status.HTTP_200_OK)
        self.assertEqual(upd.data["item"]["status"], "Settled")

    def test_sanitized_system_health_and_backup_zip(self):
        import zipfile
        it_admin = self._login("p2_it")
        recep = self._login("p2_recep")

        # Receptionist blocked from system health/backup
        self.assertEqual(recep.get("/api/system/health-summary/").status_code, status.HTTP_403_FORBIDDEN)

        hs = it_admin.get("/api/system/health-summary/")
        self.assertEqual(hs.status_code, status.HTTP_200_OK)
        self.assertTrue(hs.data["data_dir_exists"])

        zp = it_admin.get("/api/system/backup/")
        self.assertEqual(zp.status_code, status.HTTP_200_OK)
        self.assertEqual(zp["Content-Type"], "application/zip")
        with zipfile.ZipFile(io.BytesIO(zp.content)) as zf:
            names = set(zf.namelist())
            self.assertNotIn("sessions.json", names)
            if "users.json" in names:
                users_in_zip = json.loads(zf.read("users.json").decode("utf-8"))
                for u in users_in_zip:
                    self.assertNotIn("password_hash", u)


class P3EnterpriseFeaturesAndMigrationTests(SimpleTestCase):
    """
    Isolated tests for ISS-P3-01:
    - Multi-branch facilities (/api/branches/)
    - Blood Bank component inventory, cross-match reservation, issue & double-issue prevention
    - HL7 FHIR R4 Bundle export (/api/fhir/Patient/<uhid>/)
    - Idempotent JSON -> SQLite ORM migration command (migrate_json_to_db)
    """

    def setUp(self):
        from .repositories import BranchRepository, BloodBankRepository, PatientVisitRepository, InvestigationRepository
        from .echo_report_storage import EchoReportJSONStorage
        from . import domain_views, views

        self.temp_dir = tempfile.mkdtemp()
        self.admin_client = APIClient()
        self.orig_data_dir = _attach_isolated_super_admin(self.admin_client, self.temp_dir)

        self.branch_repo = BranchRepository(Path(self.temp_dir) / "branches.json")
        self.blood_repo = BloodBankRepository(Path(self.temp_dir) / "blood_bank.json")
        self.patient_storage = PatientJSONStorage(Path(self.temp_dir) / "patients.json")
        self.echo_storage = EchoReportJSONStorage(Path(self.temp_dir) / "echo_reports.json")
        self.echo_storage.patient_storage = self.patient_storage
        self.visit_repo = PatientVisitRepository(Path(self.temp_dir) / "patient_visits.json")
        self.inv_repo = InvestigationRepository(Path(self.temp_dir) / "investigations.json")

        self.orig_br = domain_views.BranchListCreateView.repo
        self.orig_br_d = domain_views.BranchDetailView.repo
        self.orig_bl = domain_views.BloodBankListCreateView.repo
        self.orig_bl_d = domain_views.BloodBankDetailView.repo
        self.orig_bl_act = domain_views.BloodBankActionView.repo
        self.orig_pat = views.storage
        self.orig_echo = views.echo_report_storage
        self.orig_visit = domain_views.patient_visit_repo
        self.orig_inv = domain_views.InvestigationListCreateView.repo

        domain_views.BranchListCreateView.repo = self.branch_repo
        domain_views.BranchDetailView.repo = self.branch_repo
        domain_views.BloodBankListCreateView.repo = self.blood_repo
        domain_views.BloodBankDetailView.repo = self.blood_repo
        domain_views.BloodBankActionView.repo = self.blood_repo
        views.storage = self.patient_storage
        views.echo_report_storage = self.echo_storage
        domain_views.patient_visit_repo = self.visit_repo
        domain_views.InvestigationListCreateView.repo = self.inv_repo

    def tearDown(self):
        from . import domain_views, views

        domain_views.BranchListCreateView.repo = self.orig_br
        domain_views.BranchDetailView.repo = self.orig_br_d
        domain_views.BloodBankListCreateView.repo = self.orig_bl
        domain_views.BloodBankDetailView.repo = self.orig_bl_d
        domain_views.BloodBankActionView.repo = self.orig_bl_act
        views.storage = self.orig_pat
        views.echo_report_storage = self.orig_echo
        domain_views.patient_visit_repo = self.orig_visit
        domain_views.InvestigationListCreateView.repo = self.orig_inv
        _restore_data_dir(self.orig_data_dir)
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_branches_and_blood_bank_crossmatch_issue(self):
        br = self.admin_client.post(
            "/api/branches/",
            {"code": "WEST", "name": "Mixu West Annex", "city": "Surat"},
            format="json",
        )
        self.assertEqual(br.status_code, status.HTTP_201_CREATED)
        self.assertGreaterEqual(len(self.admin_client.get("/api/branches/").data["branches"]), 2)

        unit = self.admin_client.post(
            "/api/blood-bank/",
            {"bag_no": "BB-001", "blood_group": "O+", "component": "PRBC", "expiry_date": "2027-06-01"},
            format="json",
        )
        self.assertEqual(unit.status_code, status.HTTP_201_CREATED)
        uid = unit.data["unit"]["id"]

        # Duplicate bag number blocked
        dup = self.admin_client.post(
            "/api/blood-bank/",
            {"bag_no": "BB-001", "blood_group": "O+", "component": "PRBC", "expiry_date": "2027-06-01"},
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        # Reserve -> Issue -> second issue blocked
        resv = self.admin_client.post(f"/api/blood-bank/{uid}/reserve/", {"uhid": "UHID-9001", "patient_name": "Kiran"}, format="json")
        self.assertEqual(resv.status_code, status.HTTP_200_OK)
        self.assertEqual(resv.data["unit"]["status"], "Reserved")

        iss = self.admin_client.post(f"/api/blood-bank/{uid}/issue/", {"uhid": "UHID-9001", "patient_name": "Kiran"}, format="json")
        self.assertEqual(iss.status_code, status.HTTP_200_OK)
        self.assertEqual(iss.data["unit"]["status"], "Issued")

        re_iss = self.admin_client.post(f"/api/blood-bank/{uid}/issue/", {"uhid": "UHID-9001"}, format="json")
        self.assertEqual(re_iss.status_code, status.HTTP_400_BAD_REQUEST)

    def test_fhir_r4_patient_bundle_export(self):
        pt = self.patient_storage.create({
            "firstName": "Aarav",
            "lastName": "Mehta",
            "age": "35",
            "sex": "Male",
            "mobile": "9876543210",
            "hospitalDoctor": "Dr. Nilesh Mahale",
        })
        uhid = pt["uhid"]
        self.inv_repo.create({
            "uhid": uhid,
            "patient_id": uhid,
            "patient_name": "Aarav Mehta",
            "test_name": "Troponin-I",
            "sample_status": "Completed",
            "impression": "Negative",
        })
        res = self.admin_client.get(f"/api/fhir/Patient/{uhid}/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["resourceType"], "Bundle")
        self.assertEqual(res.data["type"], "collection")
        types = [e["resource"]["resourceType"] for e in res.data["entry"]]
        self.assertIn("Patient", types)
        self.assertIn("DiagnosticReport", types)

    def test_idempotent_json_to_sqlite_migration_command(self):
        import subprocess, sys
        self.patient_storage.create({
            "firstName": "Sql",
            "lastName": "Migrated",
            "age": "40",
            "sex": "Female",
            "mobile": "9876512345",
            "hospitalDoctor": "Dr. Nilesh Mahale",
        })
        self.blood_repo.add_unit({"bag_no": "BB-SQL-01", "blood_group": "A+", "component": "FFP", "expiry_date": "2027-08-01"})

        db_path = Path(self.temp_dir) / "test_migration.sqlite3"
        env = dict(os.environ, MIXU_DATA_DIR=self.temp_dir, MIXU_DB_ENGINE="sqlite", MIXU_DB_PATH=str(db_path))
        backend_root = str(Path(__file__).resolve().parent.parent)

        m_res = subprocess.run([sys.executable, "manage.py", "migrate", "--noinput"], cwd=backend_root, env=env, capture_output=True, text=True)
        self.assertEqual(m_res.returncode, 0, m_res.stderr)

        mig1 = subprocess.run([sys.executable, "manage.py", "migrate_json_to_db", "--data-dir", self.temp_dir], cwd=backend_root, env=env, capture_output=True, text=True)
        self.assertEqual(mig1.returncode, 0, mig1.stderr)
        summary = json.loads(mig1.stdout)
        self.assertGreaterEqual(summary["counts"]["patients"], 1)
        self.assertEqual(summary["counts"]["blood_bank"], 1)

        # Idempotent second run succeeds with zero duplicates
        mig2 = subprocess.run([sys.executable, "manage.py", "migrate_json_to_db", "--data-dir", self.temp_dir], cwd=backend_root, env=env, capture_output=True, text=True)
        self.assertEqual(mig2.returncode, 0, mig2.stderr)


class QualityRepairACIDAndConcurrencyTests(SimpleTestCase):
    """Regression & concurrency suite covering deletion rules, empty states, bed locks, pharmacy atomicity & ORM ACID."""

    def setUp(self):
        import patients.storage as storage_module
        import patients.repositories as repo_mod
        import patients.medicine_storage as med_mod
        import patients.bill_storage as bill_mod

        self.storage_module = storage_module

        self.tmp_dir = tempfile.mkdtemp(prefix="mixu_quality_acid_")
        self.client = APIClient()
        self._orig_env_data_dir = _attach_isolated_super_admin(self.client, self.tmp_dir)
        self._orig_patient_path = self.storage_module.storage.file_path
        self._orig_bill_path = bill_mod.bill_storage.file_path
        self._orig_med_path = med_mod.medicine_storage.file_path
        self._orig_adm_path = repo_mod.admission_repo.file_path
        self._orig_bed_path = repo_mod.bed_repo.file_path
        self._orig_disp_path = repo_mod.pharmacy_dispense_repo.file_path
        self._orig_appt_path = repo_mod.appointment_repo.file_path

        self.storage_module.storage = self.storage_module.PatientJSONStorage(file_path=Path(self.tmp_dir) / "patients.json")
        from patients import views as views_mod
        views_mod.storage = self.storage_module.storage

        bill_mod.bill_storage = bill_mod.BillJSONStorage(file_path=Path(self.tmp_dir) / "bills.json")
        med_mod.medicine_storage = med_mod.MedicineJSONStorage(file_path=Path(self.tmp_dir) / "medicines.json")
        repo_mod.bed_repo = repo_mod.BedRepository(file_path=Path(self.tmp_dir) / "beds.json")
        repo_mod.admission_repo = repo_mod.IndoorAdmissionRepository(file_path=Path(self.tmp_dir) / "admissions.json")
        repo_mod.pharmacy_dispense_repo = repo_mod.PharmacyDispenseRepository(file_path=Path(self.tmp_dir) / "pharmacy_dispenses.json")
        repo_mod.appointment_repo = repo_mod.AppointmentRepository(file_path=Path(self.tmp_dir) / "appointments.json")

        self.bill_storage = bill_mod.bill_storage
        self.med_storage = med_mod.medicine_storage
        self.repo_mod = repo_mod

    def tearDown(self):
        import patients.repositories as repo_mod
        import patients.medicine_storage as med_mod
        import patients.bill_storage as bill_mod
        from patients import views as views_mod

        self.storage_module.storage = self.storage_module.PatientJSONStorage(file_path=self._orig_patient_path)
        views_mod.storage = self.storage_module.storage
        bill_mod.bill_storage = bill_mod.BillJSONStorage(file_path=self._orig_bill_path)
        med_mod.medicine_storage = med_mod.MedicineJSONStorage(file_path=self._orig_med_path)
        repo_mod.bed_repo = repo_mod.BedRepository(file_path=self._orig_bed_path)
        repo_mod.admission_repo = repo_mod.IndoorAdmissionRepository(file_path=self._orig_adm_path)
        repo_mod.pharmacy_dispense_repo = repo_mod.PharmacyDispenseRepository(file_path=self._orig_disp_path)
        repo_mod.appointment_repo = repo_mod.AppointmentRepository(file_path=self._orig_appt_path)
        if self._orig_env_data_dir is None:
            os.environ.pop("MIXU_DATA_DIR", None)
        else:
            os.environ["MIXU_DATA_DIR"] = self._orig_env_data_dir
        shutil.rmtree(self.tmp_dir, ignore_errors=True)

    def test_patient_delete_empty_state_and_referential_rules(self):
        # 1. Clean patient without clinical/billing history -> hard deleted
        r1 = self.client.post("/api/patients/", {
            "firstName": "Clean", "lastName": "Delete", "age": "30", "sex": "Male",
            "mobile": "9811111111", "hospitalDoctor": "Dr. A",
        }, format="json")
        self.assertEqual(r1.status_code, status.HTTP_201_CREATED)
        uhid1 = r1.data["patient"]["uhid"]

        d1 = self.client.delete(f"/api/patients/{uhid1}/")
        self.assertEqual(d1.status_code, status.HTTP_200_OK)
        self.assertEqual(d1.data["action"], "deleted")
        self.assertEqual(self.client.get("/api/patients/").data["count"], 0)

        # Simulated restart (fresh PatientJSONStorage instance) confirms empty state
        restarted = self.storage_module.PatientJSONStorage(file_path=Path(self.tmp_dir) / "patients.json")
        self.assertEqual(restarted.get_all(), [])

        # 2. Patient with billing history -> soft-archived (hidden from active list, bill retained)
        r2 = self.client.post("/api/patients/", {
            "firstName": "Billed", "lastName": "Archive", "age": "45", "sex": "Female",
            "mobile": "9822222222", "hospitalDoctor": "Dr. B",
        }, format="json")
        uhid2 = r2.data["patient"]["uhid"]
        self.bill_storage.create_or_get_bill(r2.data["patient"], items=[{"description": "OPD", "qty": 1, "rate": 300}], amount_received=300)

        d2 = self.client.delete(f"/api/patients/{uhid2}/")
        self.assertEqual(d2.status_code, status.HTTP_200_OK)
        self.assertEqual(d2.data["action"], "archived")
        self.assertEqual(self.client.get("/api/patients/").data["count"], 0)
        self.assertEqual(len(self.bill_storage.get_all(uhid2)), 1)

        # 3. Patient with active inpatient admission -> 409 Conflict
        r3 = self.client.post("/api/patients/", {
            "firstName": "Admitted", "lastName": "Block", "age": "50", "sex": "Male",
            "mobile": "9833333333", "hospitalDoctor": "Dr. C",
        }, format="json")
        uhid3 = r3.data["patient"]["uhid"]
        self.repo_mod.admission_repo.admit_patient({"uhid": uhid3, "patient_name": "Admitted Block", "bed_number": "GEN-01"})

        d3 = self.client.delete(f"/api/patients/{uhid3}/")
        self.assertEqual(d3.status_code, status.HTTP_409_CONFLICT)

    def test_concurrent_patient_registrations_unique_uhid(self):
        from concurrent.futures import ThreadPoolExecutor

        def _create_one(idx):
            return self.storage_module.storage.create({
                "firstName": f"Conc{idx}", "lastName": "Patient", "age": "28", "sex": "Male",
                "mobile": f"98000000{idx:02d}", "hospitalDoctor": "Dr. A",
            })

        with ThreadPoolExecutor(max_workers=8) as pool:
            created = list(pool.map(_create_one, range(8)))

        uhids = [c["uhid"] for c in created]
        self.assertEqual(len(set(uhids)), 8)
        self.assertEqual(len(self.storage_module.storage.get_all()), 8)

    def test_concurrent_bed_allocation_prevents_double_booking(self):
        from concurrent.futures import ThreadPoolExecutor

        def _admit_same_bed(idx):
            try:
                return ("ok", self.repo_mod.admission_repo.admit_patient({
                    "uhid": f"UHID-BED-{idx}", "patient_name": f"BedTest {idx}", "bed_number": "ICU-01",
                }))
            except Exception as exc:
                return ("err", str(exc))

        with ThreadPoolExecutor(max_workers=4) as pool:
            outcomes = list(pool.map(_admit_same_bed, range(4)))

        successes = [o for o in outcomes if o[0] == "ok"]
        failures = [o for o in outcomes if o[0] == "err"]
        self.assertEqual(len(successes), 1)
        self.assertEqual(len(failures), 3)
        self.assertEqual(len(self.repo_mod.admission_repo.get_all()), 1)

    def test_concurrent_pharmacy_dispense_prevents_negative_stock(self):
        from concurrent.futures import ThreadPoolExecutor

        med = self.med_storage.create({
            "brandName": "ConcAmox", "genericName": "Amoxicillin", "dosageForm": "Capsule",
            "stockQty": 5, "sellingPrice": 10.0,
        })

        def _dispense_three(_):
            try:
                return ("ok", self.repo_mod.pharmacy_dispense_repo.dispense_items(
                    {"patient_name": "Conc Patient", "items": [{"medicine_id": med["id"], "qty": 3}]},
                    medicine_store=self.med_storage,
                ))
            except Exception as exc:
                return ("err", str(exc))

        with ThreadPoolExecutor(max_workers=3) as pool:
            outcomes = list(pool.map(_dispense_three, range(3)))

        successes = [o for o in outcomes if o[0] == "ok"]
        failures = [o for o in outcomes if o[0] == "err"]
        self.assertEqual(len(successes), 1)
        self.assertEqual(len(failures), 2)
        refreshed = self.med_storage.get_by_id(med["id"])
        self.assertEqual(int(refreshed["stockQty"]), 2)

    def test_django_orm_acid_transaction_rollback(self):
        import subprocess
        import sys
        db_path = Path(self.tmp_dir) / "acid_tx.sqlite3"
        env = dict(os.environ, MIXU_DATA_DIR=self.tmp_dir, MIXU_DB_ENGINE="sqlite", MIXU_DB_PATH=str(db_path))
        backend_root = str(Path(__file__).resolve().parent.parent)

        m_res = subprocess.run([sys.executable, "manage.py", "migrate", "--noinput"], cwd=backend_root, env=env, capture_output=True, text=True)
        self.assertEqual(m_res.returncode, 0, m_res.stderr)

        script = (
            "from django.db import transaction\n"
            "from patients.models import HospitalPatientRecord\n"
            "try:\n"
            "  with transaction.atomic():\n"
            "    HospitalPatientRecord.objects.create(uhid='UHID-ROLLBACK-1', full_name='Rollback Test')\n"
            "    raise RuntimeError('forced_rollback')\n"
            "except RuntimeError:\n"
            "  pass\n"
            "print('COUNT:', HospitalPatientRecord.objects.filter(uhid='UHID-ROLLBACK-1').count())"
        )
        run_res = subprocess.run([sys.executable, "manage.py", "shell", "-c", script], cwd=backend_root, env=env, capture_output=True, text=True)
        self.assertEqual(run_res.returncode, 0, run_res.stderr)
        self.assertIn("COUNT: 0", run_res.stdout)










