export const HOSPITAL_APP_URL: string =
  import.meta.env.VITE_HOSPITAL_APP_URL || 'https://hiimesh0.github.io/mixuHos/';

/**
 * Resolves the Hospital Application URL so that when the marketing site is
 * bundled inside the Mixu Desktop app or hosted under `/marketing/`, clicking
 * "Open Hospital System" or "Staff Login" navigates directly inside the same
 * window without launching an external browser or relying on internet access.
 */
export function getHospitalAppUrl(hashRoute = '#/login'): string {
  const normalizedHash = hashRoute.startsWith('#') ? hashRoute : `#${hashRoute}`;
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname || '';
    if (pathname.includes('/marketing')) {
      try {
        return new URL(`../${normalizedHash}`, window.location.href).href;
      } catch {
        return `../${normalizedHash}`;
      }
    }
  }
  const base = HOSPITAL_APP_URL.endsWith('/') ? HOSPITAL_APP_URL : `${HOSPITAL_APP_URL}/`;
  return `${base}${normalizedHash}`;
}

export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const winConfig = (window as unknown as { __MIXU_API_URL__?: string }).__MIXU_API_URL__;
    if (winConfig && typeof winConfig === 'string') {
      return winConfig;
    }
  }
  return (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL || 'http://127.0.0.1:8000/api';
}
