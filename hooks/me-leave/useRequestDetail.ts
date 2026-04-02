import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { parseApiError } from './leaveUtils';
import type { CompOffViewDetail } from './interface/compOffInterface';
import type { ConversionViewDetail } from './interface/leaveConversionInterface';
import type { LeaveViewDetail } from './interface/requestDetailInterface';

export type { LeaveViewDetail, CompOffViewDetail, ConversionViewDetail };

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
