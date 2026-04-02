import { useQuery } from "@tanstack/react-query";
import { PerformanceKpis } from "./interface/mePerformanceReviewsInterface"; 
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import { fetchWithAuthGuard } from '@/utils/httpClient';

const isNoDataMessage = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === 'data not found' || normalized === 'no data found';
};

const normalizeKpiPayload = (payload: any) => {
  const source = payload?.data && !Array.isArray(payload?.data) ? payload.data : payload;
  const kpis = (source?.data || source?.kpis || source?.employees || []) as PerformanceKpis[];
  const totalCount = Number(source?.total_count ?? source?.totalCount ?? kpis.length ?? 0);
  const message =
    source?.message ||
    payload?.message ||
    payload?.error ||
    '';

  return { kpis, totalCount, message };
};

const buildKpiQueryParams = (
  page: number,
  pageSize: number,
  sortField?: string,
  sortOrder?: 'asc' | 'desc',
  filters: Record<string, string> = {}
) => {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  if (sortField) params.set('sortField', sortField);
  if (sortOrder) params.set('sortOrder', sortOrder);

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });

  return params;
};

/**
 * Hook to fetch all KPIs for the current user
 * Returns the full list for client-side filtering/pagination
 */
export const useMePerformance = (
  page: number = 1,
  pageSize: number = 10,
  sortField?: string,
  sortOrder?: 'asc' | 'desc',
  filters: Record<string, string> = {},
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ["me-performance-kpis", page, pageSize, sortField, sortOrder, filters],
    queryFn: async () => {
      try {
        const token = getAccessToken() || '';

        const requestBody: Record<string, string | number> = {
          page,
          pageSize,
        };

        if (sortField) requestBody.sortField = sortField;
        if (sortOrder) requestBody.sortOrder = sortOrder;

        Object.entries(filters).forEach(([key, value]) => {
          if (value) requestBody[key] = value;
        });

        const response = await fetchWithAuthGuard(API_ENDPOINTS.MEPERFORMANCE.GET_KPIS, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        }, { showNotification: false }).catch(err => {
          if (isNoDataMessage(err.message)) return { ok: true, json: () => Promise.resolve({ data: [] }) } as any;
          throw err;
        });

        const result = await response.json();
        if (!response.ok) {
          const apiMessage =
            result?.message ||
            result?.error ||
            (Array.isArray(result?.errors) && result.errors.length > 0 ? String(result.errors[0]) : undefined) ||
            "Failed to fetch Me Performance KPI data";

          if (response.status === 404 || isNoDataMessage(apiMessage)) {
            return {
              kpis: [],
              employees: [],
              totalCount: 0,
              message: typeof apiMessage === 'string' ? apiMessage : 'No KPI records found.',
            };
          }

          throw new Error(apiMessage);
        }

        const decrypted = decryptIfEnabled(result?.data);
        const payload = (decrypted && typeof decrypted === 'object') ? decrypted : result;

        if (payload?.success === false || result?.success === false) {
          const errors = payload?.errors || result?.errors;
          const message =
            (Array.isArray(errors) && errors.length > 0 && String(errors[0])) ||
            payload?.error ||
            result?.error ||
            "Failed to fetch Me Performance KPI data";

          if (isNoDataMessage(message)) {
            return {
              kpis: [],
              employees: [],
              totalCount: 0,
              message,
            };
          }

          throw new Error(message);
        }

        const normalized = normalizeKpiPayload(payload);
        return {
          ...normalized,
          employees: normalized.kpis,
          message: normalized.message,
        };
      } catch (error) {
        console.error("Error fetching Me Performance KPI list:", error);
        throw error;
      }
    },
    staleTime: 1000 * 30,
    retry: 1,
    enabled,
  });
};

// Compatibility alias (older imports may still use this name)
export const useMePerformanceKpis = useMePerformance;

/**
 * Hook to fetch a single KPI by ID from the list
 */
export const useMePerformanceKpiById = (id: number) => {
  return useQuery({
    queryKey: ["me-performance-kpi", id],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const params = buildKpiQueryParams(1, 1000);

      const response = await fetchWithAuthGuard(`${API_ENDPOINTS.MEPERFORMANCE.GET_KPIS}?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch Me Performance KPI data");

      const result = await response.json();
      const decrypted = decryptIfEnabled(result?.data);
      const { kpis } = normalizeKpiPayload(decrypted);
      const kpi = kpis.find((item) => item.id === id);

      if (!kpi) throw new Error("KPI not found");

      return kpi;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Hook to fetch me performance dashboard data (actionMeDashboard)
 */
export const useMePerformanceDashboard = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["me-performance-dashboard"],
    queryFn: async () => {
      try {
        const token = getAccessToken() || '';

        const response = await fetchWithAuthGuard(API_ENDPOINTS.MEPERFORMANCE.GET_DASHBOARD, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let result: any = null;
        try {
          result = await response.json();
        } catch {
          result = null;
        }

        if (!response.ok) {
          const apiMessage =
            result?.message ||
            result?.error ||
            (Array.isArray(result?.errors) && result.errors.length > 0 ? String(result.errors[0]) : undefined) ||
            "Failed to fetch Me Performance dashboard data";
          throw new Error(apiMessage);
        }

        const decrypted = decryptIfEnabled(result?.data);
        const payload = (decrypted && typeof decrypted === 'object') ? decrypted : result;

        if (payload?.success === false || result?.success === false) {
          const errors = payload?.errors || result?.errors;
          const message =
            (Array.isArray(errors) && errors.length > 0 && String(errors[0])) ||
            payload?.error ||
            result?.error ||
            "Failed to fetch Me Performance dashboard data";
          throw new Error(message);
        }

        return {
          ...(payload || {}),
          message: payload?.message || result?.message || '',
        };
      } catch (error) {
        console.error("Error fetching Me Performance dashboard:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60,
    retry: 1,
    throwOnError: false,
    enabled,
  });
};

// Backward-compatible aliases for existing imports
export const useEmployee = useMePerformance;
export const useEmployeeById = useMePerformanceKpiById;
