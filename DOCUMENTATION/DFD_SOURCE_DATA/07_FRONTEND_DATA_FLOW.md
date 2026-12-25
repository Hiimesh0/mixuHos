# DFD SOURCE DATA: FRONTEND DATA FLOW & STATE PIPELINE

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-07`  

---

## 1. FRONTEND DATA PIPELINE ARCHITECTURE

The frontend executes a reactive, single-directional data flow pattern:
```
[User Input Event]
        │
        ▼
[Controlled Component State (useState)]
        │
        ▼
[Synchronous Client Validation]
        │
        ▼
[Asynchronous Dispatch via API Service Module]
        │
        ├── (Mode A: HTTP Fetch) ───────► [Django REST Backend]
        │                                         │
        └── (Mode B: LocalStorage Sync) ◄─────────┘
        │
        ▼
[Promise Resolution / Normalized Model Object]
        │
        ▼
[State Mutation (setState Hooks & Derivations via useMemo)]
        │
        ▼
[DOM Re-render & User Feedback Notification]
```

---

## 2. STATE MANAGEMENT & CUSTOM HOOKS ARCHITECTURE

### A. Core React Hooks Pattern
- `useState`: Holds component-local form state, table row arrays, selection pointers, and UI modal visibility.
- `useMemo`: Computes derived financial totals (`totalCharges`, `grossAmount`, `netPayable`), filters tables (`displayEntries`), and resolves active patient records (`selectedAdmission`) without triggering unnecessary re-renders.
- `useCallback`: Memoizes data-loading routines (`loadData`) to ensure stable dependencies for `useEffect` hooks.
- `useSearchParams`: Captures context across page transitions (`?uhid=UHID-1001`, `?admId=ADM-000001`, `?id=PAT-000001`), ensuring that page refreshes do not lose the selected patient.

### B. Custom Hook: `useAutoDismissNotification`
- **Source:** `frontend/src/hooks/useAutoDismissNotification.ts`
- **Purpose:** Standardizes toast feedback across all modules.
- **Behavior:**
  - Manages `notification` state: `{ type: 'success' | 'warning' | 'error', message: string } | null`.
  - Automatically starts a timer (defaults to 4000ms).
  - Clears timer on unmount or when `dismissNotification()` is clicked.
  - Guarantees user feedback never remains permanently stuck on screen.

### C. Custom Hook: `useFormKeyboardNavigation`
- **Source:** `frontend/src/hooks/useFormKeyboardNavigation.ts`
- **Purpose:** Accelerated hospital reception data entry.
- **Behavior:**
  - Intercepts `Enter` key presses inside input fields.
  - Automatically advances focus to the next logical form control (`focusNextElement()`).
  - Triggers primary form submission when pressing `Enter` on the final field or `Ctrl+S` anywhere within the form container.

---

## 3. CLIENT PERSISTENCE & LOCALSTORAGE FALLBACK ENGINE

In `hospitalApi.ts`, `masterApi.ts`, and `patientApi.ts`, the application implements an offline-first storage engine:
```ts
function getLocal<T>(key: string, seedUrl: string, rootProp: string): Promise<T[]> {
  try {
    const raw = localStorage.getItem(`mixu_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return Promise.resolve(parsed);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed[rootProp])) {
        return Promise.resolve(parsed[rootProp]);
      }
    }
  } catch {}

  const baseUrl = import.meta.env.BASE_URL || '/';
  const fullUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}data/${seedUrl}`;
  return fetch(fullUrl)
    .then(r => r.json())
    .then(d => {
      const items = Array.isArray(d) ? d : (d[rootProp] || []);
      try { localStorage.setItem(`mixu_${key}`, JSON.stringify(items)); } catch {}
      return items;
    })
    .catch(() => []);
}
```

### LocalStorage Key Namespace:
- `mixu_patients_storage`: Array of 58 patient demographic records.
- `mixu_doctors_storage`: Array of 12 doctor master profiles.
- `mixu_medicines_storage`: Array of 35 pharmacy drugs.
- `mixu_admissions`: Array of 25 inpatient admission records.
- `mixu_beds`: Array of 24 bed records with occupancy status.
- `mixu_room_types`: Array of 5 room classifications and base tariffs.
- `mixu_dr_visits_procedures`: Array of 22 consultant rounds and bedside procedures.
- `mixu_deposits`: Array of 18 advance cash/UPI deposit entries.
- `mixu_discharges`: Array of 23 completed discharge card summaries.
- `mixu_echo_reports`: Array of 12 specialized echocardiography studies.
- `mixu_bills`: Array of 26 settled invoice ledgers.

