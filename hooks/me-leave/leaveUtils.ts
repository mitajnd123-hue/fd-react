import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import type { LeaveType, LeaveBlockedDate } from '@/types/leave.types';
import { getAccessToken } from '@/utils/auth';

// Re-export for consumers within this folder and via the barrel
export type { LeaveType };
export type BlockedDate = LeaveBlockedDate;
export { encryptIfEnabled, isEncryptionEnabled };

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AG_DEFAULT_COL_DEF = {
  resizable: true,
  sortable: true,
  filter: true,
  floatingFilter: true,
  filterParams: {
    debounceMs: 500,
  },
};

export const LEAVE_STATUS_OPTIONS = [
  { value: 1, label: 'Pending' },
  { value: 6, label: 'Approved' },
  { value: -1, label: 'Rejected' },
  { value: 0, label: 'Cancelled' },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DaySelection = 'full' | 'first' | 'second';

export interface DataTableResponse<T> {
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: T[];
}

// ---------------------------------------------------------------------------
// Utility functions
// ---------------------------------------------------------------------------

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function statusBadgeClass(statusLabel: string): string {
  const s = statusLabel?.toLowerCase();
  if (s === 'pending') return 'badge bg-warning text-dark';
  if (s === 'approved') return 'badge bg-success';
  if (s === 'rejected') return 'badge bg-danger';
  if (s === 'cancelled') return 'badge bg-secondary';
  return 'badge bg-secondary';
}

export function nextAppUrl(path: string): string {
  const envBase = process.env.NEXT_PUBLIC_BASE_PATH;
  const base = (envBase && envBase.trim()) || '/app';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function toYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daySelectionToPayload(selection: DaySelection): {
  value: number;
  half: 'first' | 'second' | null;
} {
  if (selection === 'first') return { value: 0.5, half: 'first' };
  if (selection === 'second') return { value: 0.5, half: 'second' };
  return { value: 1, half: null };
}

// ---------------------------------------------------------------------------
// Internal shared helpers (not re-exported through barrel)
// ---------------------------------------------------------------------------

export function handleUnauthorized(): never {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '/app';
    const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
    window.location.replace(`${normalizedBase}/login`);
  }
  throw new Error('Session expired. Redirecting to login...');
}

export async function parseApiError(response: Response, fallbackMessage: string): Promise<never> {
  if (response.status === 401) {
    return handleUnauthorized();
  }
  try {
    const result = await response.json();
    throw new Error(result?.message ?? fallbackMessage);
  } catch {
    throw new Error(fallbackMessage);
  }
}

export async function fetchLeave<T>(url: string, year?: number): Promise<T> {
  const token = getAccessToken() || '';
  const builtUrl = year ? `${url}?year=${year}` : url;
  const response = await fetch(builtUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    return parseApiError(response, `Leave API error: ${response.status}`);
  }
  const result = await response.json();
  return decryptIfEnabled(result.data) as T;
}

export async function fetchLeaveTable<T>(url: string, params: Record<string, unknown>): Promise<T> {
  const token = getAccessToken() || '';
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val === undefined || val === null) continue;
    if (Array.isArray(val)) {
      val.forEach((v) => qs.append(`${key}[]`, String(v)));
    } else {
      qs.set(key, String(val));
    }
  }
  const fullUrl = `${url}?${qs.toString()}`;
  const response = await fetch(fullUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return parseApiError(response, `API error: ${response.status}`);
  const result = await response.json();
  return decryptIfEnabled(result.data) as T;
}
