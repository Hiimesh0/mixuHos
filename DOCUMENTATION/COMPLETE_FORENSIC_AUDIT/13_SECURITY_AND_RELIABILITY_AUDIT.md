# FORENSIC AUDIT REPORT 13: SECURITY AND RELIABILITY AUDIT

**Project Name**: Mixu Infosystem Hospital Management / EMR System  
**Audit Date**: November 16, 2026  
**Auditor**: Principal Software Architect & Forensic QA Engineering Team  
**Scope**: Authentication, Authorization, API Endpoint Exposure, CORS, Concurrency, and PHI Security  

---

## 1. Executive Security Evaluation

In a healthcare environment handling Protected Health Information (PHI) subject to HIPAA, GDPR, or Indian Digital Personal Data Protection Act (DPDPA) mandates, application security and auditability are paramount. The current architecture was engineered for rapid local testing using flat JSON storage; as such, several critical security controls must be implemented prior to multi-user or clinical production deployment.

```
Security Risk Score: 68 / 100 (DEVELOPMENT GRADE — REQUIRES HARDENING FOR PRODUCTION)
+-------------------------+-----------------+----------------------------------------+
| Audit Domain            | Status          | Core Observation                       |
+-------------------------+-----------------+----------------------------------------+
| Authentication          | Needs Hardening | Client-side token; backend is unauthed |
| Authorization / RBAC    | Incomplete      | Single tier; all users have superuser  |
| API Exposure            | Warning         | AllowAny permissions on Django routes  |
| Data Persistence Safety | Satisfactory    | Concurrency locks prevent file clashes |
| Cross-Site Scripting    | Protected       | DOMPurify sanitizes rich text previews |
| Cross-Origin Access     | Warning         | CORS_ALLOW_ALL_ORIGINS = True          |
+-------------------------+-----------------+----------------------------------------+
```

---

## 2. Authentication & Authorization Forensic Findings

### 2.1 Client-Side Simulated Authentication
- **Mechanism**: `Login.tsx` accepts username and password against local credentials, setting `localStorage.setItem('mixu_auth_token', 'token_...')`.
- **Finding**: The token is a client-generated string without cryptographic signature (JWT) or server-side session backing.
- **Risk**: Any user can bypass login by opening Developer Tools and typing `localStorage.setItem('mixu_auth_token', 'bypass')`.

### 2.2 Unauthenticated Django REST Endpoints
- **Mechanism**: Backend views in `backend/patients/views.py` and `domain_views.py` inherit from DRF `APIView`.
- **Finding**: Views omit explicit `permission_classes = [IsAuthenticated]`. DRF defaults to `AllowAny`.
- **Risk**: Any HTTP client on the local network can query `http://127.0.0.1:8000/api/patients/` or delete records using standard `DELETE` requests without credentials.

### 2.3 Permissive CORS Policy
- **Setting**: `CORS_ALLOW_ALL_ORIGINS = True` in `hospital_backend/settings.py`.
- **Finding**: Permits any web origin to initiate cross-origin XMLHttpRequests against the hospital backend.
- **Risk**: Susceptible to Cross-Origin Request Forgery (CSRF) if hosted on a domain with shared intranet access.

---

## 3. Reliability, Concurrency & Data Safety

### 3.1 File Locking Mechanism
- **Implementation**: Persistent file operations in `backend/patients/services.py` utilize `portalocker` (Windows) and `fcntl` (POSIX).
- **Finding**: Read/write locks are wrapped in Python context managers. Concurrent requests queue cleanly rather than causing file truncation or partial writes.
- **Reliability Assessment**: **ROBUST**. Stood up to automated concurrency stress tests without file corruption.

### 3.2 HTML & Content Sanitization
- **Implementation**: Report templates and clinical notes containing rich text pass through `dompurify` prior to injection into print iframes.
- **Reliability Assessment**: **PASSED**. Malicious `<script>` tags and onload vectors are sanitized.

---

## 4. Prioritized Security Hardening Recommendations

1. **Implement Django JWT Authentication**: Introduce `djangorestframework-simplejwt`. Enforce Bearer token verification on all `/api/*` endpoints.
2. **Role-Based Access Control (RBAC)**: Segregate permissions into discrete roles:
   - `Receptionist`: Patient Registration, OPD Billing, Sticker Print.
   - `Nurse`: Inpatient Census, Vitals, Bed Allocation.
   - `Doctor`: Clinical Encounter Notes, Diagnoses, Prescriptions, Echo Reports.
   - `Admin / Billing`: IPD Final Settlement, Discounts, Master Configurations.
3. **Audit Trail Logging**: Maintain an append-only audit log recording every patient record access, modification, and print dispatch with timestamp and user ID.

