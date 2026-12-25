/**
 * Hospital timezone date utilities strictly aligned to Asia/Kolkata (IST, UTC+05:30).
 */

export const HOSPITAL_TIMEZONE = 'Asia/Kolkata';

/**
 * Convert an ISO timestamp, Date object, or YYYY-MM-DD string into a canonical
 * YYYY-MM-DD date string in Asia/Kolkata local time.
 */
export function getKolkataDateString(input?: string | Date | null): string {
  if (!input) return '';
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return '';
    // Preserve pure date-only strings directly without UTC shift
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const parsed = new Date(trimmed);
    if (isNaN(parsed.getTime())) {
      return trimmed.slice(0, 10);
    }
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: HOSPITAL_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(parsed);
  }
  if (isNaN(input.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: HOSPITAL_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(input);
}

/**
 * Check if an ISO registration timestamp corresponds to today's date in Asia/Kolkata.
 */
export function isRegisteredTodayIST(createdAt?: string | null): boolean {
  if (!createdAt) return false;
  const regDate = getKolkataDateString(createdAt);
  const todayIST = getKolkataDateString(new Date());
  return Boolean(regDate && todayIST && regDate === todayIST);
}

/**
 * Format an ISO timestamp or date string as DD-MMM-YYYY in Asia/Kolkata.
 */
export function formatISTDate(input?: string | null): string {
  if (!input) return '—';
  const trimmed = String(input).trim();
  if (!trimmed) return '—';
  const dateObj = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00+05:30`)
    : new Date(trimmed);
  if (isNaN(dateObj.getTime())) return trimmed;
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: HOSPITAL_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(dateObj)
    .replace(/ /g, '-');
}

/**
 * Format an ISO timestamp as DD-MMM-YYYY, hh:mm AM/PM in Asia/Kolkata.
 */
export function formatISTDateTime(input?: string | null): string {
  if (!input) return '—';
  const trimmed = String(input).trim();
  if (!trimmed) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return formatISTDate(trimmed);
  }
  const dateObj = new Date(trimmed);
  if (isNaN(dateObj.getTime())) return trimmed;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: HOSPITAL_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dateObj);
}
