# Role-Wise RBAC & API Permission Test Report

| Role | Allowed Endpoint Check | Denied Endpoint Check | Result |
|---|---|---|---|
| `receptionist` | `GET /patients/ -> 200 (exp 200)` | `GET /accounts/summary/ -> 403 (exp 403)` | **PASS** |
| `doctor` | `GET /prescriptions/ -> 200 (exp 200)` | `POST /users/ -> 403 (exp 403)` | **PASS** |
| `nurse` | `GET /nursing-tasks/ -> 200 (exp 200)` | `POST /roles/ -> 403 (exp 403)` | **PASS** |
| `lab_technician` | `GET /investigations/ -> 200 (exp 200)` | `POST /bills/ -> 403 (exp 403)` | **PASS** |
| `pharmacist` | `GET /pharmacy/dispense/ -> 200 (exp 200)` | `POST /admissions/ -> 403 (exp 403)` | **PASS** |
| `billing_cashier` | `GET /bills/ -> 200 (exp 200)` | `POST /roles/ -> 403 (exp 403)` | **PASS** |
| `accountant` | `GET /accounts/summary/ -> 200 (exp 200)` | `POST /prescriptions/ -> 403 (exp 403)` | **PASS** |
| `inventory_manager` | `GET /medicines/ -> 200 (exp 200)` | `POST /users/ -> 403 (exp 403)` | **PASS** |
| `hospital_admin` | `GET /patients/ -> 200 (exp 200)` | `POST /roles/ -> 403 (exp 403)` | **PASS** |
| `it_admin` | `GET /users/ -> 200 (exp 200)` | `POST /bills/ -> 403 (exp 403)` | **PASS** |
| `super_admin` | `GET /roles/ -> 200 (exp 200)` | `GET /accounts/summary/ -> 200 (exp 200)` | **PASS** |
