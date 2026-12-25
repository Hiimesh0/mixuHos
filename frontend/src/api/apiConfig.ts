/**
 * Centralized API Configuration, Dynamic Desktop Port Resolution & Auth Token Injection.
 */

export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const runtimeUrl = (window as unknown as { __MIXU_API_URL__?: string }).__MIXU_API_URL__;
    if (runtimeUrl && runtimeUrl.trim()) {
      return runtimeUrl.replace(/\/+$/, '');
    }
  }
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:8000/api';
    }
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) {
      return `http://${host}:8000/api`;
    }
    if (host.includes('github.io') || host.includes('vercel.app')) {
      return '';
    }
  }
  return 'http://127.0.0.1:8000/api';
}

export function getStoredSessionToken(): string | null {
  try {
    const raw = localStorage.getItem('mixu_session');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.token === 'string' && parsed.token ? parsed.token : null;
  } catch {
    return null;
  }
}

export function getAuthHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra || {});
  const token = getStoredSessionToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return headers;
}

export function isOfflineDemoMode(): boolean {
  const allowDemo = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_ALLOW_OFFLINE_DEMO === 'true';
  if (allowDemo) return true;
  return getApiBaseUrl() === '';
}

const OPERATIONAL_CACHE_PREFIXES = [
  'mixu_patients',
  'mixu_bills',
  'mixu_echo',
  'mixu_doctors',
  'mixu_medicines',
  'mixu_report_templates',
  'mixu_admissions',
  'mixu_patient_visits',
  'mixu_deposits',
  'mixu_discharges',
  'mixu_investigations',
  'mixu_certificates',
  'mixu_dr_visits_procedures',
  'mixu_ot_entries',
  'mixu_contacts',
  'mixu_clinical_',
  'mixu_master_',
  'mixu_roles',
  'mixu_users',
  'mixu_demo_requests',
  'mixu_last_invoice_seq',
];

export function clearOperationalBrowserCaches(): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k === 'mixu_session' || k === 'auth' || k === 'isAuthenticated' || k === 'userName' || k === 'userRole') {
        continue;
      }
      if (OPERATIONAL_CACHE_PREFIXES.some(prefix => k.startsWith(prefix)) || k.endsWith('_storage')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    // Ignore storage access errors
  }
}

let interceptorInstalled = false;

/**
 * Ensures every fetch() call targeting the Mixu backend API:
 * 1) Rewrites default 127.0.0.1:8000/api to window.__MIXU_API_URL__ when Electron picks an alternate port
 * 2) Attaches Authorization: Bearer <token> from active mixu_session
 */
export function installGlobalApiInterceptor(): void {
  if (interceptorInstalled || typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return;
  }
  interceptorInstalled = true;
  if (!isOfflineDemoMode()) {
    clearOperationalBrowserCaches();
  }
  const nativeFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const activeBase = getApiBaseUrl();
    let targetInput = input;

    if (typeof input === 'string' && activeBase) {
      if (input.startsWith('http://127.0.0.1:8000/api') && activeBase !== 'http://127.0.0.1:8000/api') {
        targetInput = activeBase + input.slice('http://127.0.0.1:8000/api'.length);
      }
    }

    const urlStr = typeof targetInput === 'string'
      ? targetInput
      : targetInput instanceof URL
        ? targetInput.toString()
        : targetInput.url;

    const isBackendApi = Boolean(activeBase && urlStr.startsWith(activeBase)) || urlStr.includes('/api/');

    if (isBackendApi) {
      const token = getStoredSessionToken();
      if (token) {
        const headers = new Headers(init?.headers || (targetInput instanceof Request ? targetInput.headers : undefined));
        if (!headers.has('Authorization')) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        return nativeFetch(targetInput, { ...init, headers });
      }
    }

    return nativeFetch(targetInput, init);
  };
}
