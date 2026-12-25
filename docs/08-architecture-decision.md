# Architecture Decision

Based on the SS analysis, the following architecture is proposed:

## 1. Monolith vs Microservices
**Decision: Modular Monolith (Django)**
**Why:** The hospital workflows (Registration, Admission, Clinical, Billing) are highly coupled. Billing relies intimately on every clinical and administrative action (room occupation, operations, medicines). A microservices architecture would introduce severe distributed transaction problems for billing and require a highly complex event-driven architecture, increasing risk and development time without immediate benefit. A modular monolith provides the simplicity required for rapid delivery while allowing clear module boundaries (Django Apps).

## 2. Frontend Architecture
**Decision: React + TypeScript (Vite/Next.js)**
**Why:** The legacy application relies heavily on dynamic, data-rich tables (e.g., Room Status, Billing Details) and modal popups. React provides excellent component reuse for these patterns. TypeScript ensures type safety, which is critical for financial and medical data. 
State Management: Zustand or Redux for global states like active patient context.

## 3. Backend Architecture
**Decision: Django + Django REST Framework**
**Why:** Python and Django offer excellent rapid development capabilities for complex relational data models. DRF provides a robust, standardized way to build the APIs needed by the React frontend.

## 4. Database Architecture
**Decision: MySQL (Relational)**
**Why:** Financial consistency and complex relational linkages (Patient -> Admission -> Bed -> Charges -> Bill -> Deposit) demand ACID compliance and robust foreign key constraints. MySQL provides high performance for read-heavy operations if properly indexed.

## 5. Authentication & Authorization
**Decision: JWT via HTTP-only Cookies + RBAC**
**Why:** Standard, secure API authentication. Role-Based Access Control (RBAC) is essential (Cashier, Doctor, Nurse, Admin) to prevent unauthorized access to financial and medical records. Django's built-in auth extended with groups/permissions will handle this.

## 6. Financial Integrity Strategy
**Decision: Database-level Transactions and DECIMAL types**
**Why:** All currency fields will use MySQL `DECIMAL(10,2)`. API endpoints handling billing/deposits will be wrapped in `transaction.atomic()` to prevent partial saves if a failure occurs. The backend is the absolute source of truth for financial calculations.

## 7. Reporting & Printing Strategy
**Decision: Server-side PDF generation (e.g., ReportLab / WeasyPrint) or Frontend Print CSS**
**Why:** Legacy software relies heavily on printing (Stickers, Folders, Receipts, Discharge Cards). React Print CSS can handle simple UI printing, but for rigid financial/legal formats, server-side PDF generation ensures pixel-perfect consistency regardless of the user's browser.
