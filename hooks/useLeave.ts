import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import type {
  LeaveBootstrapData,
  LeaveType,
  LeaveBlockedDate,
} from '@/types/leave.types';

export type { LeaveType };
// Re-export canonical name used by consumers
export type BlockedDate = LeaveBlockedDate;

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

export type DaySelection = 'full' | 'first' | 'second';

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

function handleUnauthorized(): never {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '/app';
    const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
    window.location.replace(`${normalizedBase}/login`);
  }
  throw new Error('Session expired. Redirecting to login...');
}

async function parseApiError(response: Response, fallbackMessage: string): Promise<never> {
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

// ---------------------------------------------------------------------------
// Shared fetch helper
// ---------------------------------------------------------------------------

async function fetchLeave<T>(url: string, year?: number): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';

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

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Fetches aggregated leave dashboard payload in a single API call.
 * Corresponds to GET /api/leave/leave-dashboard
 */
export function useLeaveBootstrap(year?: number) {
  return useQuery<LeaveBootstrapData>({
    queryKey: ['leave-dashboard', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    staleTime: 1000 * 60,
    retry: 1,
  });
}

export interface PartialDayPayload {
  from_date: string;
  partial_type: 'late' | 'early' | 'intervening';
  comment: string;
  late_minutes?: number;
  early_minutes?: number;
  intervening_minutes?: number;
  intervening_start_time?: string;
  intervening_end_time?: string;
}

/**
 * Submits a new partial-day leave request.
 * Corresponds to POST /api/leave/partial-day
 * Invalidates leave-summary on success so the pending list refreshes.
 */
export function useSavePartialDay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PartialDayPayload) => {
      const token =
        typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';

      const response = await fetch(API_ENDPOINTS.LEAVE.PARTIAL_DAY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          return handleUnauthorized();
        }
        throw new Error(result?.message ?? 'Failed to submit partial leave');
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Helper for table-style GET requests with arbitrary query params
// ---------------------------------------------------------------------------

async function fetchLeaveTable<T>(url: string, params: Record<string, unknown>): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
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

// ---------------------------------------------------------------------------
// Leave Types
// ---------------------------------------------------------------------------

export function useLeaveTypes(year?: number) {
  return useQuery<LeaveBootstrapData, Error, { data: LeaveType[]; year: number }>({
    queryKey: ['leave-dashboard', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    select: (data) => data.leaveTypes,
    staleTime: 1000 * 60,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Blocked Dates
// ---------------------------------------------------------------------------

export function useBlockedDates(year?: number) {
  return useQuery<LeaveBootstrapData, Error, BlockedDate[]>({
    queryKey: ['leave-dashboard', year],
    queryFn: () => fetchLeave<LeaveBootstrapData>(API_ENDPOINTS.LEAVE.LEAVE_DASHBOARD, year),
    select: (data) => data.blockedDates,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave Request (submit)
// ---------------------------------------------------------------------------

export interface LeaveRequestPayload {
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason?: string;
  duration_type?: string;
  per_day_data?: string;
  length_days?: number;
}

export function useSaveLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LeaveRequestPayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          return handleUnauthorized();
        }
        throw new Error(result?.message ?? 'Failed to submit leave request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Leave History table
// ---------------------------------------------------------------------------

export interface LeaveHistoryParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
  'search[value]'?: string;
  'order[0][column]'?: number;
  'order[0][dir]'?: 'asc' | 'desc';
}

export interface LeaveHistoryRow {
  leave_date: string;
  leave_type: string;
  status: string;
  requested_by: string;
  applied_on: string;
  leave_note: string;
  rejection_reason: string;
  action_meta?: {
    type: 'leave';
    id: number;
    status: number;
    can_view: boolean;
    can_edit: boolean;
    can_cancel: boolean;
    view_url: string;
    edit_url?: string | null;
    cancel_url?: string | null;
  };
  actions: string;
}

export interface DataTableResponse<T> {
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: T[];
}

export function useLeaveHistory(params: LeaveHistoryParams) {
  return useQuery<DataTableResponse<LeaveHistoryRow>>({
    queryKey: ['leave-history', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<LeaveHistoryRow>>(API_ENDPOINTS.LEAVE.HISTORY, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave Conversions table
// ---------------------------------------------------------------------------

export interface LeaveConversionParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
}

export interface LeaveConversionRow {
  requested_date: string;
  from_leave_type_name: string;
  to_leave_type_name: string;
  leave_used: string;
  leave_credited: string;
  status_label: string;
  status_class: string;
  requested_by: string;
  approved_date: string;
  rejection_reason: string;
  action_meta?: {
    type: 'conversion';
    id: number;
    status: number;
    can_view: boolean;
    can_edit: boolean;
    can_cancel: boolean;
    view_url: string;
    edit_url?: string | null;
    cancel_url?: string | null;
  };
  actions: string;
}

export function useLeaveConversions(params: LeaveConversionParams) {
  return useQuery<DataTableResponse<LeaveConversionRow>>({
    queryKey: ['leave-conversions', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<LeaveConversionRow>>(API_ENDPOINTS.LEAVE.CONVERSIONS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Comp-Off Requests table
// ---------------------------------------------------------------------------

export interface CompOffParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  status?: number[];
  'search[value]'?: string;
}

export interface CompOffRow {
  created_at: string;
  from_date: string;
  duration: string;
  status_label: string;
  status_class: string;
  reason: string;
  attendance_verified: string;
  rejection_reason: string;
  // Raw fields for edit pre-fill
  from_date_raw?: string;
  to_date_raw?: string;
  half_day?: number;
  session?: number | null;
  from_session?: number | null;
  to_session?: number | null;
  action_meta?: {
    type: 'comp_off';
    id: number;
    status: number;
    can_view: boolean;
    can_edit: boolean;
    can_cancel: boolean;
    view_url: string;
    edit_url?: string | null;
    cancel_url?: string | null;
  };
  actions: string;
}

export function useCompOffs(params: CompOffParams) {
  return useQuery<DataTableResponse<CompOffRow>>({
    queryKey: ['leave-comp-offs', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<CompOffRow>>(API_ENDPOINTS.LEAVE.COMP_OFFS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Partial Leave Conversion
// ---------------------------------------------------------------------------

export interface ConversionOption {
  value: number;
  label: string;
}

export function useConversionOptions() {
  return useQuery<ConversionOption[]>({
    queryKey: ['leave-conversion-options'],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CONVERSION_OPTIONS, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch conversion options');
      const result = await response.json();
      return decryptIfEnabled(result.data) as ConversionOption[];
    },
    staleTime: 1000 * 60,
    retry: 1,
  });
}

export interface ConvertPartialPayload {
  leave_used: number;
}

export function useConvertPartialLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ConvertPartialPayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CONVERT_PARTIAL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit conversion request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Comp-Off Request
// ---------------------------------------------------------------------------

export interface CompOffRequestPayload {
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export function useSaveCompOffRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CompOffRequestPayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.COMP_OFF_REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit comp-off request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Cancel Comp-Off
// ---------------------------------------------------------------------------

export function useCancelCompOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (compOffId: number) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_COMP_OFF, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: compOffId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel comp-off request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Cancel Conversion
// ---------------------------------------------------------------------------

export function useCancelConversion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversionId: number) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_CONVERSION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: conversionId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel conversion');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Update Comp-Off (Edit)
// ---------------------------------------------------------------------------

export interface UpdateCompOffPayload {
  id: number;
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export function useUpdateCompOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateCompOffPayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.UPDATE_COMP_OFF, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to update comp-off request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-comp-offs'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Work From Home Requests table
// ---------------------------------------------------------------------------

export interface WfhParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  status?: number[];
  'search[value]'?: string;
}

export interface WfhRow {
  requested_on: string;
  wfh_start_date: string;
  wfh_end_date: string;
  reason: string;
  status_label: string;
  status_class: string;
}

export function useWfhRequests(params: WfhParams) {
  return useQuery<DataTableResponse<WfhRow>>({
    queryKey: ['leave-wfh-requests', params],
    queryFn: () =>
      fetchLeaveTable<DataTableResponse<WfhRow>>(API_ENDPOINTS.LEAVE.WFH_REQUESTS, params as Record<string, unknown>),
    staleTime: 1000 * 30,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// WFH Request submit
// ---------------------------------------------------------------------------

export interface WfhRequestPayload {
  wfh_start_date: string;
  wfh_end_date: string;
  reason: string;
}

export function useSaveWfhRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: WfhRequestPayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.WFH_REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message ?? 'Failed to submit WFH request');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-wfh-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Leave Policies
// ---------------------------------------------------------------------------

export interface LeavePolicyItem {
  id: number;
  title: string;
  leave_type_id: number;
  content: string;
}

export interface LeavePoliciesResponse {
  year: number;
  policies: LeavePolicyItem[];
}

export function useLeavePolicies(year?: number) {
  return useQuery<LeavePoliciesResponse>({
    queryKey: ['leave-policies', year],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const url = year ? `${API_ENDPOINTS.LEAVE.POLICIES}?year=${year}` : API_ENDPOINTS.LEAVE.POLICIES;
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Failed to fetch leave policies');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeavePoliciesResponse;
    },
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave Details (balance history + leave policy by leave type)
// ---------------------------------------------------------------------------

export interface LeaveBalanceHistoryRow {
  transaction_date: string;
  transaction_date_iso: string;
  change: number;
  balance: number;
  reason: string;
}

export interface LeaveBalanceHistoryResponse {
  leave_id: number;
  year: number;
  rows: LeaveBalanceHistoryRow[];
}

export function useLeaveBalanceHistory(leaveId?: number, year?: number, enabled = true) {
  return useQuery<LeaveBalanceHistoryResponse>({
    queryKey: ['leave-balance-history', leaveId, year],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const qs = new URLSearchParams();
      if (leaveId) qs.set('leave_id', String(leaveId));
      if (year) qs.set('year', String(year));
      const response = await fetch(`${API_ENDPOINTS.LEAVE.BALANCE_HISTORY}?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch leave balance history');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeaveBalanceHistoryResponse;
    },
    enabled: Boolean(leaveId) && enabled,
    staleTime: 1000 * 30,
    retry: 1,
  });
}

export interface LeaveTypePolicyResponse {
  leave_id: number;
  year: number;
  policy: LeavePolicyItem | null;
}

export function useLeaveTypePolicy(leaveId?: number, year?: number, enabled = true) {
  return useQuery<LeaveTypePolicyResponse>({
    queryKey: ['leave-type-policy', leaveId, year],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const qs = new URLSearchParams();
      if (leaveId) qs.set('leave_id', String(leaveId));
      if (year) qs.set('year', String(year));
      const response = await fetch(`${API_ENDPOINTS.LEAVE.LEAVE_POLICY}?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch leave policy');
      const result = await response.json();
      return decryptIfEnabled(result.data) as LeaveTypePolicyResponse;
    },
    enabled: Boolean(leaveId) && enabled,
    staleTime: 1000 * 60,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// Leave View Detail / Cancel / Update (used by LeaveHistorySection)
// ---------------------------------------------------------------------------

export interface LeaveViewDetail {
  employee: { name: string; job_title: string; department: string; location: string; profile_pic: string | null };
  leave: {
    id: number; leave_type_id: number; leave_type: string; from_date: string; to_date: string;
    requested_on: string; leave_reason: string; total_days: number; total_hours: number;
    has_partial: boolean; duration_type: number; length_hours: number;
    details: Array<{ date: string; duration_label: string; length_days: number; length_hours: number }>;
  };
  status: { code: number; label: string; badge_class: string };
  approval_chain: Array<{ name: string; role: string; status: string; acted_at: string | null; picture_blob: string | null; epic_type: string | null }>;
  latest_comment: string | null;
  latest_comment_by: string | null;
}

// ---------------------------------------------------------------------------
// Comp-Off detail view
// ---------------------------------------------------------------------------
export interface CompOffViewDetail {
  employee: { name: string; job_title: string; department: string; location: string; profile_pic: string | null };
  request_type: string;
  date_range: string;
  credit_days: string;
  requested_on: string;
  attendance_verified: boolean;
  attendance_summary: string | null;
  reason: string;
  rejection_reason: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}

// ---------------------------------------------------------------------------
// Conversion detail view
// ---------------------------------------------------------------------------
export interface ConversionViewDetail {
  employee: { name: string; job_title: string; profile_pic: string | null };
  from_leave_type: string;
  to_leave_type: string;
  leave_used: number;
  leave_credited: number;
  requested_on: string;
  note: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}

// ---------------------------------------------------------------------------
// Unified request-detail hook for all leave request types
// Usage:
//   useRequestViewDetail('leave', id)      → data: LeaveViewDetail
//   useRequestViewDetail('comp_off', id)   → data: CompOffViewDetail
//   useRequestViewDetail('conversion', id) → data: ConversionViewDetail
// ---------------------------------------------------------------------------
export function useRequestViewDetail(type: 'leave',      id: number | null): ReturnType<typeof useQuery<LeaveViewDetail>>;
export function useRequestViewDetail(type: 'comp_off',   id: number | null): ReturnType<typeof useQuery<CompOffViewDetail>>;
export function useRequestViewDetail(type: 'conversion', id: number | null): ReturnType<typeof useQuery<ConversionViewDetail>>;
export function useRequestViewDetail(type: 'leave' | 'comp_off' | 'conversion', id: number | null) {
  return useQuery({
    queryKey: ['request-view-detail', type, id],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const res = await fetch(`${API_ENDPOINTS.LEAVE.REQUEST_DETAIL}?type=${type}&id=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return parseApiError(res, 'Failed to fetch request details');
      const result = await res.json();
      return decryptIfEnabled(result.data);
    },
    enabled: id !== null && id > 0,
    staleTime: 0,
    retry: 1,
  });
}

export interface CancelLeavePayload {
  leave_id: number;
  comment?: string;
}

export function useCancelLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CancelLeavePayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.CANCEL_LEAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to cancel leave request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
    },
  });
}

export interface UpdateLeavePayload {
  leave_id: number;
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason: string;
  duration_type: string;
  per_day_data: string;
  length_days: number;
}

export function useUpdateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateLeavePayload) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      const response = await fetch(API_ENDPOINTS.LEAVE.UPDATE_LEAVE, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message ?? 'Failed to update leave request');
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-history'] });
      queryClient.invalidateQueries({ queryKey: ['leave-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leave-view-detail'] });
    },
  });
}

