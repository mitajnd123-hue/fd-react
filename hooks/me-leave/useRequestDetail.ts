import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { parseApiError } from './leaveUtils';
import type { CompOffViewDetail } from './useCompOffs';
import type { ConversionViewDetail } from './useLeaveConversions';

export type { CompOffViewDetail, ConversionViewDetail };

// ---------------------------------------------------------------------------
// Leave View Detail interface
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
      const token = getAccessToken() || '';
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
