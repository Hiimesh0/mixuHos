# Performance Strategy

Performance is critical for the hospital environment. The following strategies will be implemented:

## 1. Database Optimization
- **Indexes:** Strict B-Tree indexing on primary lookup fields: UHID, IPD No, Mobile Number, Patient Name.
- **Query Optimization:** Django ORM uses `select_related` and `prefetch_related` extensively to avoid N+1 query problems, especially on complex screens like the Billing Details or Room Status.
- **Pagination:** All lists (e.g., patient search, past bills) will use cursor or limit-offset pagination. No API will return unbounded lists.

## 2. Frontend Performance
- **React Rendering:** Use `React.memo` and `useMemo` for large tables (like the Billing item grid or Room Status grid) to prevent unnecessary re-renders when a single cell updates.
- **Debouncing:** Search inputs (e.g., Patient Name search) will be debounced by 300ms to reduce API load.
- **Request Deduplication:** Use React Query (or RTK Query) to cache API responses and prevent duplicate requests for the same data (e.g., fetching the same Master configuration lists across different components).

## 3. Caching Strategy
- **Master Data:** Data that rarely changes (Room Types, Doctor Lists, Standard Charges) will be cached in Redis or at the application memory level to ensure sub-10ms response times for dropdowns.

## 4. Background Processing
- **Reporting:** Complex reports (like monthly financial summaries) will be pushed to a Celery task queue to avoid blocking the HTTP thread, with the frontend polling or using WebSockets for completion notification.
