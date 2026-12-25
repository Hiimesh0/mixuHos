# DFD SOURCE DATA: ERROR, EXCEPTION AND RECOVERY FLOW

**Project:** Mixu Infosystem Hospital Management System  
**Repository:** `mixuHos`  
**Frontend Deployment:** `https://hiimesh0.github.io/mixuHos/`  
**Document Code:** `DFD-SRC-14`  

---

## 1. EXCEPTION MATRIX & RECOVERY PIPELINE

| Failure Scenario | Detection Layer | Programmatic Behavior | User Feedback / Message | Recovery Action | Data Integrity Impact |
|:---|:---|:---|:---|:---|:---:|
| **Missing Production Backend (GitHub Pages)** | Client API Gateway | `API_BASE_URL` is empty; skips HTTP fetch | Transparent; no red error banners | Falls back to `localStorage` + static seed | **Zero data loss; purely local persistence** |
| **Backend Server Crashed / Network Drop** | Client API Service | `fetch()` throws `TypeError: Failed to fetch` | Handled inside `catch {}` block | Falls back to `getLocal<T>()` / `saveLocal<T>()` | Local changes preserved; ready for later sync |
| **Mandatory Form Field Empty** | UI Component Pre-submit | Validates `if (!firstName.trim())` | Amber toast: `"Please enter patient name."` | Form submission halted; cursor focused on input | **Zero disk write; invalid data rejected** |
| **Invalid Bed Allocation (Occupied Bed Selected)** | Backend Repo / UI | Backend checks `bed.status == 'Occupied'` | Red toast: `"Bed 101 is already occupied."` | Admission aborted; dropdown refreshes vacant beds | Bed status preserved |
| **Corrupted JSON on Server** | Python `BaseJSONRepository` | `json.load()` throws `JSONDecodeError` | HTTP 500: `"Repository data corrupted"` | Logs error; returns empty array `[]` gracefully | File locked; automatic backup recovery |
| **Negative Rate / Calculation Underflow** | UI Component Math | Validates `Math.max(0, rate)` | Amber toast: `"Rate cannot be negative."` | Value clamped to `0`; calculation re-evaluated | Prevents negative invoice ledgers |
| **Browser Print Popup Blocked** | Document Print Engine | `window.print()` / `window.open` blocked | Fallback to direct file download | In-memory `jspdf.save('document.pdf')` triggered | PDF saved to user's local disk |
| **Page Refresh Mid-Inpatient Entry** | React Router Lifecycle | Component unmounts and remounts | None; seamless reload | Reads `searchParams.get('admId')`; reselects patient | State reconstructed from query parameters |
| **Duplicate Patient Submission (Rapid Double Click)** | UI State Machine | `loading` state set to `true` on click | Submit button disabled with spinner | Button ignores subsequent clicks until complete | Prevents duplicate sequence IDs |
| **Uncaught React Render Crash** | `ErrorBoundary.tsx` | `componentDidCatch(error, errorInfo)` | Fallback card: `"Something went wrong"` | Displays "Reload Page" button | Prevents white-screen crash of entire app |

