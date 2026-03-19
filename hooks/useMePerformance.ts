import { useQuery } from "@tanstack/react-query";
import { PerformanceKpis } from "@/themes/nifty/components/view/me/performance/kpis/columns";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";

const normalizeKpiPayload = (payload: any) => {
  const source = payload?.data && !Array.isArray(payload?.data) ? payload.data : payload;
  const kpis = (source?.data || source?.kpis || source?.employees || []) as PerformanceKpis[];
  const totalCount = Number(source?.total_count ?? source?.totalCount ?? kpis.length ?? 0);

  return { kpis, totalCount };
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
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';

        const requestBody: Record<string, string | number> = {
          page,
          pageSize,
        };

        if (sortField) requestBody.sortField = sortField;
        if (sortOrder) requestBody.sortOrder = sortOrder;

        Object.entries(filters).forEach(([key, value]) => {
          if (value) requestBody[key] = value;
        });

        const response = await fetch(API_ENDPOINTS.MEPERFORMANCE.GET_KPIS, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(requestBody),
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
            "Failed to fetch Me Performance KPI data";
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
          throw new Error(message);
        }

        const normalized = normalizeKpiPayload(payload);
        return {
          ...normalized,
          employees: normalized.kpis,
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
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      
      const response = await fetch(API_ENDPOINTS.MEPERFORMANCE.GET_KPIS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ page: 1, pageSize: 1000 }),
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

// Backward-compatible aliases for existing imports
export const useEmployee = useMePerformance;
export const useEmployeeById = useMePerformanceKpiById;
