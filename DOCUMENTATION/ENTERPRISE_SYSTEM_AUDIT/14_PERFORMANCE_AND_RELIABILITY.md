# 14. Performance, Scalability & Desktop Reliability Report

## 1. JSON Storage Scalability Benchmarks (`backend/scalability_benchmark_report.json`)

Measured benchmarks across `1,000` to `200,000` synthetic records and `1` to `50` concurrent counters:

| Dataset Size | JSON Size (MB) | RAM (MB) | Serialize Write (ms) | Parse Read (ms) | Multi-Column Filter (ms) | Architectural Verdict |
|---:|---:|---:|---:|---:|---:|---|
| `1,000` | 0.27 | 0.75 | 33.24 | 24.62 | 0.46 | **EXCELLENT** |
| `10,000` | 2.69 | 7.50 | 481.18 | 221.75 | 16.52 | **EXCELLENT** |
| `50,000` | 13.52 | 37.64 | 2,907.70 | 1,333.22 | 108.77 | **ACCEPTABLE (with caching)** |
| `100,000` | 27.06 | 75.22 | 5,149.45 | 2,599.80 | 220.17 | **BOTTLENECK — PostgreSQL Recommended** |
| `200,000` | 54.34 | 150.68 | 10,817.74 | 5,287.92 | 464.90 | **BOTTLENECK — PostgreSQL Mandatory** |

**Concurrency (`1–50` simultaneous writers in `scalability_benchmark_report.json` + live `CON-01`):**
- `50` concurrent counters (`500` tx): `367.1 tx/s`, `140.02 ms` P95 latency, `124.49 ms` lock wait.
- Isolated `CON-01` (`10` threads × `5` creates = `50` concurrent `PatientJSONStorage.create()`): **50/50 stored, 50 unique UHIDs, 0 dropped updates**.
- **Limitation:** Because every JSON update serializes and rewrites the entire file atomically, datasets above `~50,000` patients/transactions experience `>2.9s–10.8s` write pauses per transaction, making **PostgreSQL migration mandatory** for large multi-counter hospitals.

## 2. Electron Desktop & Local Backend Reliability (`electron/main.cjs`)
- **Single-Instance & Clean Exit:** Enforced via `app.requestSingleInstanceLock()`; `stopOwnedBackend()` kills only its own spawned `mixu-backend.exe` PID cleanly on quit.
- **Dynamic Port & Health Readiness:** Probes `8000` (or free ephemeral port), waits up to `30s` polling `GET /api/health/` (`service === "mixu-backend"`), injects `window.__MIXU_API_URL__` via `/mixu-config.js`, and writes diagnostics to `%APPDATA%\Mixu Hospital\backend.log`.
- **Frontend Client Bottleneck:** `patientApi`, `clinicalApi`, `hospitalApi`, `echoReportApi`, `accountsApi`, `masterApi`, and `authApi` still maintain independent hardcoded `127.0.0.1:8000` strings instead of sharing `window.__MIXU_API_URL__`.
- **Unverified Desktop Scenarios:** Interactive GUI installation on a separate clean Windows VM, cold Windows restart persistence, and multi-resolution (`1280×720`, `1366×768`, `1920×1080` at `100%/125%/150%` DPI) visual inspection remain unexecuted in this environment.
