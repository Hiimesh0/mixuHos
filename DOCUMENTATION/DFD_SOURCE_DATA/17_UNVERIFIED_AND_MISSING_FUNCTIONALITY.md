# DFD SOURCE DATA: UNVERIFIED, PLANNED AND EXTENDED FUNCTIONALITY AUDIT

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-17`  

---

## 1. IMPLEMENTATION FIDELITY & GAP ANALYSIS

In strict compliance with forensic audit rules, this document records capabilities that are intentionally stubbed, mock-assisted, or scheduled for future engineering phases.

---

### 1. Payment Gateway Integration
- **Current Implementation:** Cash, Card, and UPI payments are recorded manually via input reference fields (`transactionRef`, `payment_mode`) in `/billing`, `/inpatient-bill`, and `/deposit-entry`.
- **Status:** **FUNCTIONAL MANUAL AUDIT** (Does not initiate automated bank/Razorpay API webhooks; records cashier-verified transaction reference strings).

### 2. Authentication & Authorization Enforcement
- **Current Implementation:** Login screen (`/login`) manages client-side authentication tokens (`mixu_auth_token`, `mixu_user_role`) in `localStorage`.
- **Status:** **CLIENT-MANAGED RBAC** (Allows graceful offline operation on GitHub Pages; production backend does not currently reject unauthenticated read queries from localhost IP terminals).

### 3. MySQL / PostgreSQL Relational Database Engine
- **Current Implementation:** 28 atomic flat-file JSON stores in `backend/data/*.json` managed via `BaseJSONRepository`.
- **Status:** **PROVEN FLAT-FILE PERSISTENCE (SQL READY)** (All JSON models are strictly typed and relational-compatible; actual MySQL container connection is scheduled for post-JSON testing phase).

### 4. Direct Thermal POS Hardware Drivers
- **Current Implementation:** Thermal slips (case papers, deposit receipts) rely on CSS `@media print` invoking native OS print dialogs, or `jspdf` generating 80mm/A4 PDF streams.
- **Status:** **BROWSER PRINT INTERFACE** (Does not communicate with raw ESC/POS thermal serial/USB hardware ports directly).

