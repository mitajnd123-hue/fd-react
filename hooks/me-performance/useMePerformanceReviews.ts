import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { MePerformanceReviewDetail,PerformanceReviews } from "./interface/mePerformanceReviewsInterface";

const toNumber = (value: unknown) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const toNullableNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
};

const toRecordArray = (value: unknown): Array<Record<string, unknown>> => {
  if (Array.isArray(value)) {
    return value as Array<Record<string, unknown>>;
  }

  return [];
};

const pickFirstRecordArray = (...values: unknown[]): Array<Record<string, unknown>> => {
  for (const value of values) {
    if (Array.isArray(value)) {
      return value as Array<Record<string, unknown>>;
    }
  }

  return [];
};

const isNoDataMessage = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === 'data not found' || normalized === 'no data found';
};

const normalizeReviewsPayload = (payload: any) => {
  const source = payload?.data && !Array.isArray(payload?.data) ? payload.data : payload;
  const rawReviews = pickFirstRecordArray(
    source?.data,
    source?.reviews,
    source?.employees,
    source?.items,
    source?.rows
  );
  const reviews = rawReviews.map((review) => {
    const overallScore = toNullableNumber(
      review?.overall_score ??
      review?.overallScore ??
      review?.score
    );

    return {
      id: toNumber(review?.id),
      review_id: review?.review_id ?? review?.reviewId ?? review?.id ?? '',
      employee_id: review?.employee_id ?? review?.employeeId ?? '',
      review_date: String(review?.review_date ?? ''),
      manager_name: String(review?.manager_name ?? ''),
      approver_name: String(review?.approver_name ?? ''),
      overall_score: overallScore,
      status: String(review?.status ?? ''),
      actions: String(review?.actions ?? ''),
    };
  }) as PerformanceReviews[];
  const totalCount = Number(source?.total_count ?? source?.totalCount ?? reviews.length ?? 0);
  const message =
    source?.message ||
    payload?.message ||
    payload?.error ||
    '';

  return { reviews, totalCount, message };
};



const buildReviewsQueryParams = (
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

const normalizeReviewDetailPayload = (payload: any): MePerformanceReviewDetail => {
  const source = payload?.data && !Array.isArray(payload?.data) ? payload.data : payload;
  const rawPoints = (source?.points || []) as Array<Record<string, unknown>>;
  const toScalar = (value: unknown): string | number => {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    return String(value ?? '');
  };

  const toOptionalScalar = (value: unknown): string | number | null => {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    return String(value);
  };

  return {
    review_date: String(
      source?.review_date ??
      source?.reviewDate ??
      source?.review?.review_date ??
      source?.review?.reviewDate ??
      ''
    ),
    late_arrival: toNumber(source?.late_arrival ?? source?.lateArrival ?? 0),
    present_days: toNumber(source?.present_days ?? source?.presentDays ?? 0),
    total_actual_score: toNumber(
      source?.total_actual_score ??
      source?.totalActualScore ??
      source?.review?.total_actual_score ??
      source?.review?.totalActualScore ??
      0
    ),
    points: rawPoints.map((point) => ({
      id: toScalar(point?.id),
      review_id: toScalar(point?.review_id ?? point?.reviewId),
      kpi_id: toScalar(point?.kpi_id ?? point?.kpiId),
      kpi_name: point?.kpi_name ? String(point.kpi_name) : null,
      weightage: toOptionalScalar(point?.weightage),
      score: toOptionalScalar(point?.score),
      score_description: point?.score_description ? String(point.score_description) : null,
      actual_score: toOptionalScalar(point?.actual_score ?? point?.actualScore),
      remarks: point?.remarks ? String(point.remarks) : null,
    })),
  };
};

/**
 * Hook to fetch all reviews for the current user
 * Returns the full list for client-side filtering/pagination
 */
export const useMePerformanceReviews = (
  page: number = 1,
  pageSize: number = 10,
  sortField?: string,
  sortOrder?: 'asc' | 'desc',
  filters: Record<string, string> = {},
  enabled: boolean = true
) => {
  const safePage = Number.isFinite(Number(page)) ? Math.max(1, Math.trunc(Number(page))) : 1;
  const safePageSizeRaw = Number.isFinite(Number(pageSize)) ? Math.trunc(Number(pageSize)) : 10;
  const safePageSize = Math.min(50, Math.max(1, safePageSizeRaw));

  return useQuery({
    queryKey: ["me-performance-reviews", safePage, safePageSize, sortField, sortOrder, filters],
    queryFn: async () => {
      try {
        const token = getAccessToken() || '';
        const reviewsEndpoint = API_ENDPOINTS?.MEPERFORMANCEREVIEWS?.GET_REVIEWS;

        if (!reviewsEndpoint) {
          throw new Error('Me Performance Reviews endpoint is not configured');
        }

        const safeFilters = filters && typeof filters === 'object' ? filters : {};
        const params = buildReviewsQueryParams(safePage, safePageSize, sortField, sortOrder, safeFilters);

        let response: Response;
        let result: any = null;

        try {
          response = await fetchWithAuthGuard(`${reviewsEndpoint}?${params.toString()}`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }, { showNotification: false });
          
          try {
            result = await response.json();
          } catch {
            result = null;
          }
        } catch (error: any) {
          if (isNoDataMessage(error.message)) {
            return {
              reviews: [],
              totalCount: 0,
              message: error.message,
            };
          }
          throw error;
        }

        if (!response.ok) {
          const apiMessage =
            result?.message ||
            result?.error ||
            (Array.isArray(result?.errors) && result.errors.length > 0 ? String(result.errors[0]) : undefined) ||
            "Failed to fetch Me Performance Reviews data";

          if (response.status === 404 || isNoDataMessage(apiMessage)) {
            return {
              reviews: [],
              totalCount: 0,
              message: typeof apiMessage === 'string' ? apiMessage : 'No performance reviews found.',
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
            "Failed to fetch Me Performance Reviews data";

          if (isNoDataMessage(message)) {
            return {
              reviews: [],
              totalCount: 0,
              message,
            };
          }

          throw new Error(message);
        }

        const normalized = normalizeReviewsPayload(payload);
        return {
          ...normalized,
          reviews: normalized.reviews,
          message: normalized.message,
        };
      } catch (error) {
        console.error("Error fetching Me Performance Reviews list:", error);
        throw error;
      }
    },
    staleTime: 1000 * 30,
    retry: 1,
    enabled,
  });
};

// Compatibility aliases (older imports may still use these names)
export const useMePerformance = useMePerformanceReviews;
export const useMePerformanceKpis = useMePerformanceReviews;

/**
 * Hook to fetch a single review by ID from the list
 */
export const useMePerformanceReviewById = (id: number) => {
  return useQuery({
    queryKey: ["me-performance-review", id],
    queryFn: async () => {
      const token = getAccessToken() || '';
      const reviewsEndpoint = API_ENDPOINTS?.MEPERFORMANCEREVIEWS?.GET_REVIEWS;

      if (!reviewsEndpoint) {
        throw new Error('Me Performance Reviews endpoint is not configured');
      }

      const params = buildReviewsQueryParams(1, 1000);

      const response = await fetchWithAuthGuard(`${reviewsEndpoint}?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch Me Performance Reviews data");

      const result = await response.json();
      const decrypted = decryptIfEnabled(result?.data);
      const { reviews } = normalizeReviewsPayload(decrypted);
      const review = reviews.find((item) => item.id === id);

      if (!review) throw new Error("Performance review not found");

      return review;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useMePerformanceReviewDetail = (reviewId: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["me-performance-review-detail", reviewId],
    queryFn: async () => {
      try {
        const token = getAccessToken() || '';
        const reviewViewEndpoint = API_ENDPOINTS?.MEPERFORMANCEREVIEWS?.POST_REVIEW_VIEW;

        if (!reviewViewEndpoint) {
          throw new Error('Me Performance review detail endpoint is not configured');
        }

        let response: Response;
        let result: any = null;

        try {
          response = await fetchWithAuthGuard(reviewViewEndpoint, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ rid: reviewId }),
          }, { showNotification: false });

          try {
            result = await response.json();
          } catch {
            result = null;
          }
        } catch (error: any) {
          if (isNoDataMessage(error.message)) {
            return null;
          }
          throw error;
        }

        if (!response.ok) {
          const apiMessage =
            result?.message ||
            result?.error ||
            (Array.isArray(result?.errors) && result.errors.length > 0 ? String(result.errors[0]) : undefined) ||
            'Failed to fetch Me Performance review detail';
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
            'Failed to fetch Me Performance review detail';
          throw new Error(message);
        }

        return normalizeReviewDetailPayload(payload);
      } catch (error) {
        console.error('Error fetching Me Performance review detail:', error);
        throw error;
      }
    },
    enabled: enabled && reviewId > 0,
    staleTime: 1000 * 30,
    retry: 1,
  });
};

// Backward-compatible aliases for existing imports
export const useMePerformanceKpiById = useMePerformanceReviewById;
export const useEmployee = useMePerformanceReviews;
export const useEmployeeById = useMePerformanceReviewById;


