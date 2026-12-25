# MIXU INFOSYSTEM — ERROR AND FAILURE FLOW SPECIFICATION

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Deployment URL:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `ERR-FAIL-13`  
**Status:** Complete Fault-Tolerance & Resilience Specification  

---

## 1. ERROR ARCHITECTURE & FAILURE RECOVERY MATRIX

Mixu Infosystem employs a layered defense against client, network, and storage failures, ensuring clinical records are never lost or corrupted.

```mermaid
flowchart TD
    ACTION["User Submits Form / Action"] --> DETECT{"Error Detected?"}
    
    DETECT -- "Validation Error (Client)" --> V_ERR["1. Client Field Validation Trap"]
    DETECT -- "Network / Server Offline" --> N_ERR["2. Network Gateway Fallback"]
    DETECT -- "JSON Parse / Corrupted File" --> S_ERR["3. Repository Seed Fallback"]
    DETECT -- "Unexpected Runtime Crash" --> E_ERR["4. React Error Boundary Trap"]
    DETECT -- "No Error (Success)" --> OK["Save Success & Update State"]

    %% Recovery paths
    V_ERR --> MSG_WARN["Show Auto-Dismiss Amber Toast<br/>Focus cursor on invalid input"]
    N_ERR --> REC_LS["Persist to Browser LocalStorage<br/>Log silent console note"]
    S_ERR --> REC_SEED["Re-hydrate from /mixuHos/data/*.json<br/>Re-initialize clean array"]
    E_ERR --> REC_CRASH["Display Graceful Fallback Card<br/>Offer 'Reload Page' button"]

    REC_LS --> OK
    REC_SEED --> OK
```

---

## 2. DETAILED SCENARIO-BY-SCENARIO FAULT SPECIFICATION

### Scenario 1: Backend Server is Offline / Unreachable
- **Trigger:** Django backend (port 8000) is stopped or user opens GitHub Pages HTTPS URL.
- **Detection:** `fetch()` promise rejects with `TypeError: Failed to fetch` or `API_BASE_URL` is empty.
- **Handling:** API service catches exception in `catch {}` block and delegates execution to `getLocal<T>()` / `saveLocal<T>()`.
- **User Experience:** Seamless; zero blocking errors; operations proceed using client-side `localStorage`.

### Scenario 2: Form Submitted with Missing Required Fields
- **Trigger:** User clicks "Save Patient" without filling `firstName` or `mobile`.
- **Detection:** Pre-submit check: `if (!firstName.trim()) { ... }` in component.
- **Handling:** Aborts API dispatch immediately. Calls `setNotification({ type: 'warning', message: 'Please enter patient name.' })`.
- **Recovery:** Amber alert displays for 4 seconds; input field highlights in red; user corrects and re-submits.

### Scenario 3: Corrupted or Malformed JSON on Disk
- **Trigger:** Manual editing introduces invalid JSON syntax (e.g. trailing comma) in `patients.json`.
- **Detection:** Python `json.load()` raises `json.JSONDecodeError` inside `BaseJSONRepository._read_file()`.
- **Handling:** Repository logs critical warning and returns an empty list `[]` instead of raising an unhandled 500 error.
- **Recovery:** Front desk is served the default list while an administrator restores the JSON file from the automated timestamp backup.

### Scenario 4: User Refreshes Browser Mid-Operation
- **Trigger:** Staff presses F5 or browser reload while on `/dr-visit-procedure` or `/inpatient-bill`.
- **Detection:** React component unmounts and re-executes `useEffect` on load.
- **Handling:** Component inspects URL search parameters (`searchParams.get('admId')`, `searchParams.get('uhid')`).
- **Recovery:** Re-syncs state from storage and auto-selects the previously active patient without blanking the screen.

### Scenario 5: Print Engine Fails or Popup Blocked
- **Trigger:** Browser blocks `window.open` or printer driver fails during `window.print()`.
- **Detection:** JavaScript print handler wrapped in `try ... catch`.
- **Handling:** In-memory fallback generates downloadable vector PDF blob using `jspdf.save('document.pdf')`.
- **Recovery:** User receives standard browser file download prompt rather than a failed print dialog.

