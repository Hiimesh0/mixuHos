# 01 — COMPLETE WEBSITE OVERVIEW: MIXU INFOSYSTEM HOSPITAL MANAGEMENT SYSTEM

**Project**: Mixu Infosystem Hospital Management / EMR System (`mixuHos`)  
**Repository Working Directory**: [`c:\Users\kanth\Desktop\Project_1`](file:///c:/Users/kanth/Desktop/Project_1)  
**Document**: System Architecture, Technology Stack, Navigation Framework & Operational Topology  
**Target Audience**: Hospital Administrators, Clinical Directors, Nursing Supervisors, IT Support & Software Engineers  
**Status**: **Authoritative Operational Reference**

---

## 1. System Mission & Operational Scope

The **Mixu Infosystem Hospital Management System** is a full-featured, responsive clinical and administrative enterprise portal tailored for medium-to-large private hospitals, multispecialty clinics, and nursing homes. It unifies outpatient registration, inpatient admissions, ward/bed occupancy, daily doctor rounds, bedside surgical procedures, operation theatre logging, diagnostic reporting (including 2D Echocardiography), multi-tier patient billing, deposit receipts, statutory medical certification, and healthcare master catalog management.

```
+---------------------------------------------------------------------------------------------------+
|                                  MIXU INFOSYSTEM EMR ARCHITECTURE                                 |
+---------------------------------------------------------------------------------------------------+
|  FRONTEND (React 19 + TypeScript + Vite 8)                      BACKEND (Django 4.2 REST API)    |
|  - 46 Domain Components                                         - 32 REST Endpoints               |
|  - Dynamic Collapsible Multi-Level Sidebar                      - Cross-Origin Middleware (CORS)  |
|  - Client-Side Auto-Dismiss Notifications                       - Thread-Safe Inter-Process Lock  |
|  - Universal Print & PDF Engines (jsPDF + Barcode)              - Flat-File JSON Storage Layer    |
|  - LocalStorage Caching & Static Fallbacks                      - 28 Authoritative JSON Schemas   |
+------------------------------------+------------------------------+-------------------------------+
                                     |                              |
                                     v                              v
                           [ HTTP 127.0.0.1:8000/api ]     [ backend/data/*.json ]
```

---

## 2. Technical Stack & Component Topology

### 2.1 Frontend Architecture
- **Framework**: [React 19.2.8](file:///c:/Users/kanth/Desktop/Project_1/frontend/package.json) with Strict Mode enabled.
- **Language**: TypeScript 6.0 with strict typing across all clinical entities.
- **Build System**: Vite 8.3.0 Client Compiler producing hashed production assets in `frontend/dist/`.
- **Routing Engine**: React Router DOM v7 (`<BrowserRouter>` with basename `/mixuHos` for GitHub Pages deployment and fallback root support).
- **Styling**: Pure CSS Modules (`*.module.css`) combined with unified CSS variables defining the Mixu Hospital branding theme (Primary Blue: `#4285F4`, Red Alert: `#EA4335`, Warm Yellow: `#FBBC05`, Success Green: `#34A853`, Dark Slate: `#202124`, Light Slate: `#F8FAFC`, Border Gray: `#E2E8F0`).
- **Icons**: Lucide React 1.52.0 providing scalable medical and UI icons.
- **Barcodes & Cameras**: `@zxing/library` for device camera video stream decoding and `jsbarcode` for CODE128 barcode generation.
- **Document Generation**: `jspdf` 4.2.1 and `html2canvas` for client-side pixel-perfect thermal sticker and A4 invoice generation.

### 2.2 Backend Architecture
- **Engine**: Python 3.14 with [Django 4.2.30](file:///c:/Users/kanth/Desktop/Project_1/backend/hospital_backend/settings.py).
- **REST Dispatcher**: Django Class-Based Views inheriting from standard `View` with custom JSON response serialization (`JsonResponse`).
- **Network Middleware**: [`SimpleCorsMiddleware`](file:///c:/Users/kanth/Desktop/Project_1/backend/hospital_backend/middleware.py) providing cross-origin resource sharing, `Access-Control-Allow-Origin: *`, and Private Network Access (`Access-Control-Allow-Private-Network: true`) for Chrome loopback communication.
- **Persistence Pattern**: Flat-file JSON repository pattern implemented via dedicated Python storage managers:
  - [`patients/storage.py`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/storage.py): Inpatient admissions, discharges, beds, room types, deposits, visits, and certificates.
  - [`patients/echo_report_storage.py`](file:///c:/Users/kanth/Desktop/Project_1/backend/patients/echo_report_storage.py): 2D Echocardiography clinical records and measurements.
  - Master repositories for doctors, medicines, OPD charges, and report templates.

### 2.3 Data Storage & Persistence Guarantee
All system records reside permanently within [`backend/data/`](file:///c:/Users/kanth/Desktop/Project_1/backend/data/) across 28 flat-file JSON tables. Each write operation utilizes:
1. **Inter-Process File Locking**: Prevents concurrent race conditions during rapid multi-user logging.
2. **Atomic Writes**: Data is serialized to a temporary swap file before replacing the target JSON document.
3. **Sequential Key Allocation**: Primary keys follow strict prefix conventions (`UHID-XXXX`, `ADM-XXXXXX`, `DIS-XXXXXX`, `BILL-XXXXXX`, `DVP-XXXXXX`, `DEP-XXXXXX`, `ECHO-XXXXXX`).
4. **Client-Side Cache Mirroring**: High-frequency lookups are synchronized to the browser's `localStorage` (`mixu_*`), providing offline capabilities if the network is disconnected.

---

## 3. Global Layout & Navigation Framework

The application user interface conforms to an ergonomic hospital workspace designed to reduce cognitive fatigue:

```
+---------------------------------------------------------------------------------------------------+
|  [Logo] Mixu Infosystem EMR  | [Active Patient: UHID-1001] | [Active Ward: ICU-01] | [Exit Button] |
+------------------------------+--------------------------------------------------------------------+
| SIDEBAR NAVIGATION (270px)   | MAIN CLINICAL WORKSPACE                                            |
| [Toggle Collapse / Expand]   |                                                                    |
|                              |  +--------------------------------------------------------------+  |
| SECTION 1: WORKING MODULES   |  | [Notification Banner: Green Success / Red Alert Dismissable] |  |
| - Patient Registration       |  +--------------------------------------------------------------+  |
| - Patient History            |                                                                    |
| - Doctor Master              |  [Active Form / Data Table / Metric Cards / Action Buttons]        |
| - Medicine Master            |                                                                    |
| - Report Template            |                                                                    |
| - Echo Report                |                                                                    |
|                              |                                                                    |
| SECTION 2: OTHER MODULES     |                                                                    |
| - Inpatient Operations (11)  |                                                                    |
| - Billing & Finance (5)      |                                                                    |
| - Master Catalogs (13)       |                                                                    |
| - Diagnostic Reports (2)     |                                                                    |
| - Statutory Certs (4)        |                                                                    |
| - Utilities (2)              |                                                                    |
+------------------------------+--------------------------------------------------------------------+
```

### 3.1 Top Header
- **Hospital Emblem**: Mixu Infosystem brand identity and title.
- **Mobile Hamburger Toggle**: Reveals the responsive slide-out drawer on tablet and phone viewports (`<= 1024px`).
- **Session Controls**: Quick sign-out button clearing cached authentication states.

### 3.2 Dynamic Multi-Level Sidebar
- **Desktop Collapse Mode**: Can be toggled between expanded (270px) and compact icon-only mode (72px).
- **Auto-Focus Collapse**: Automatically collapses to icon-only mode whenever a user clicks into a form input or table, maximizing workspace visibility for clinical data entry.
- **Structured Accordions & Flyouts**: Nested master catalogs (`IPD Master`, `OPD Master`, `Certificates`, `Diagnostics`) expand inline on desktop and render debounced flyouts in collapsed mode.

---

## 4. Authentication & Security Boundary

1. **Authentication State**: Managed via React client-side state (`isAuthenticated`) persisted in `localStorage` (`mixu_auth_token`).
2. **Role Model**: The application utilizes a **Unified Clinical Session Model**. Any verified hospital operator has access to all active routes and operational tools.
3. **Protected Routing**: Unauthenticated requests navigating to any route are intercepted by React Router and redirected to `/login`. Upon successful sign-in, the user is redirected to the primary workstation: `/patient-registration`.

---

## 5. Master Route Directory Summary

| Category | Primary Route | Core Function |
| :--- | :--- | :--- |
| **Front Office** | [`/patient-registration`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientRegistration/PatientRegistration.tsx) | Patient search, demographics entry, sticker generation & OPD billing |
| **Medical Records**| [`/patient-past-info`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/PatientPastInfo/PatientPastInfo.tsx) | Complete chronological clinical timeline (OPD, IPD, Echo, Labs) |
| **Inpatient Hub** | [`/indoor-option`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorOption/IndoorOption.tsx) | 20-card inpatient command center for admitted patients |
| **Admissions** | [`/indoor-register`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/IndoorRegister/IndoorRegister.tsx) | IPD registration, bed assignment, ward selection & admission logging |
| **Clinical Rounds**| [`/dr-visit-procedure`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DrVisitProcedure/DrVisitProcedure.tsx) | Doctor consultant rounds, bedside nursing & procedural charges |
| **Surgery / OT** | [`/ot-entry`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/OtEntry/OtEntry.tsx) | Operation theatre scheduling, surgeon notes & anesthesia logging |
| **Discharge** | [`/discharge-card`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/DischargeCard/DischargeCard.tsx) | Clinical discharge summary, condition at discharge & bed release |
| **Finance** | [`/billing`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/Billing/Billing.tsx) & [`/inpatient-bill`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InpatientBill/InpatientBill.tsx) | OPD/IPD invoices, itemized charges, discounts & final settlements |
| **Diagnostics** | [`/echo-report`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/EchoReport/EchoReport.tsx) & [`/investigation-ordered`](file:///c:/Users/kanth/Desktop/Project_1/frontend/src/components/InvestigationOrdered/InvestigationOrdered.tsx) | 2D Echocardiography, pathology tests & radiology tracking |

