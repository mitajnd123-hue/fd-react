"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { getAccessToken } from '@/utils/auth';
import { notification_alert } from '@/utils/notifications';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { useAuctionCategoryStore } from '@/stores/useAuctionCategoryStore';

// ==================== TYPES ====================

export interface AuctionCategoryItem {
  id: number;
  auction_id: number;
  category_name: string;
  year: string;
  year_code: string;
  min_player: number | null;
  max_player: number | null;
  min_bid: number | null;
  increment: number | null;
  created_at: string;
  modified_at: string;
  auction_name?: string;
}

export interface AuctionYearOption {
  id: number;
  year_code: string;
  year: string;
  status: string;
}

export interface AuctionOption {
  id: number;
  name: string;
  year: string;
}

type ListData = {
  year: string;
  years: AuctionYearOption[];
  auctions: AuctionOption[];
  total_count: number;
  page: number;
  pageSize: number;
  items: AuctionCategoryItem[];
};

type DetailData = {
  item: AuctionCategoryItem;
  years: AuctionYearOption[];
  auctions: AuctionOption[];
};

type BackendResponse<T> = {
  status: string;
  message: string;
  code: number;
  data: T;
};

type SuccessResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type MixedApiResponse<T> = SuccessResponse<T> | BackendResponse<T> | T;

type ProxySuccess<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type HookMode = 'list' | 'view' | 'create' | 'update';

const AUCTION_CATEGORY_ROUTES = {
  list: '/act-category',
  create: '/act-category/create',
  view: '/act-category/view',
  update: '/act-category/update',
} as const;

export type CategoryForm = {
  auction_id: string;
  year: string;
  category_name: string;
  min_player: string;
  max_player: string;
  min_bid: string;
  increment: string;
};

const getHeaders = () => {
  const token = getAccessToken() || '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

// ==================== HELPER FUNCTIONS ====================

const convertToNumberOrNull = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeYearForBackend = (value: string): string => {
  const year = value.trim();
  const match = year.match(/^(\d{4})-(\d{4})$/);
  if (match) {
    return `${match[1]}${match[2].slice(2)}`;
  }
  return year;
};

const getErrorMessageFromResponse = async (response: Response, fallback: string): Promise<string> => {
  try {
    const json = await response.json();
    return json?.message || fallback;
  } catch {
    return fallback;
  }
};

const extractCleanData = <T>(json: MixedApiResponse<T>): T => {
  const successWrapped = json as Partial<SuccessResponse<T>>;
  if (typeof successWrapped.success === 'boolean') {
    if (!successWrapped.success || successWrapped.data === undefined || successWrapped.data === null) {
      throw new Error(successWrapped.message || 'Request failed');
    }

    return decryptIfEnabled(successWrapped.data) as T;
  }

  const wrapped = json as Partial<BackendResponse<T>>;
  if (typeof wrapped.code === 'number') {
    if (wrapped.code !== 200 || wrapped.data === undefined || wrapped.data === null) {
      throw new Error(wrapped.message || 'Request failed');
    }
    return decryptIfEnabled(wrapped.data) as T;
  }

  return decryptIfEnabled(json) as T;
};

// ==================== COMMON API CALLER ====================

const callCategoryApi = async (payload: any, method: 'POST' | 'PUT' = 'POST') => {
  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt auction category payload');
  }

  const requestBody = encryptionEnabled 
    ? { payload: encryptedPayload } 
    : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.CATEGORY, {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers: getHeaders(),
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessageFromResponse(response, 'Request failed'));
  }

  const json = await response.json();
  return extractCleanData(json);
};

// ==================== MAIN HOOK ====================

export function useAuctionCategory({
  mode,
  categoryId = null,
  initialPageSize = 10,
}: {
  mode: HookMode;
  categoryId?: number | null;
  initialPageSize?: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { context, isInitialized, initializeContext, setContext } = useAuctionCategoryStore();
  const resolvedCategoryId = categoryId ?? context?.categoryId ?? null;

  // ---------- State ----------
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [selectedYear, setSelectedYear] = useState('');

  const [form, setForm] = useState<CategoryForm>({
    auction_id: '',
    year: '',
    category_name: '',
    min_player: '',
    max_player: '',
    min_bid: '',
    increment: '',
  });
  const [touchedRequiredFields, setTouchedRequiredFields] = useState<Partial<Record<keyof CategoryForm, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const lastErrorRef = useRef('');   // Prevents duplicate error toasts

  // Initialize Zustand store
  useEffect(() => {
    if (!isInitialized) initializeContext();
  }, [isInitialized, initializeContext]);

  useEffect(() => {
    if (mode !== 'list') return;
    useAuctionCategoryStore.getState().clearContext();
  }, [mode]);

  // Redirect if trying to view/update without ID
  useEffect(() => {
    if (isInitialized && (mode === 'view' || mode === 'update') && !resolvedCategoryId) {
      notification_alert('warning', 'Session expired or invalid page access. Please select a category again.');
      router.replace('/act-category');
    }
  }, [isInitialized, mode, resolvedCategoryId, router]);

  // ---------- Queries ----------
  const queryConfig = {
    staleTime: 60_000,
    refetchOnMount: false as const,
    refetchOnWindowFocus: false as const,
    refetchOnReconnect: false as const,
    retry: 1,
  };

  const listQuery = useQuery<ListData, Error>({
    queryKey: ['auction-category', 'list', page, pageSize, selectedYear],
    enabled: mode === 'list',
    queryFn: () => callCategoryApi({ page, pageSize, year: selectedYear.trim() || undefined }),
    ...queryConfig,
    refetchOnMount: true,
  });

  const detailQuery = useQuery<DetailData, Error>({
    queryKey: ['auction-category', 'detail', resolvedCategoryId],
    enabled: (mode === 'view' || mode === 'update') && !!resolvedCategoryId,
    queryFn: () => callCategoryApi({ category_id: resolvedCategoryId }),
    ...queryConfig,
  });

  const createMetaQuery = useQuery<ListData, Error>({
    queryKey: ['auction-category', 'meta'],
    enabled: mode === 'create',
    queryFn: () => callCategoryApi({ page: 1, pageSize: 1 }),
    ...queryConfig,
  });

  // ---------- Error Toast (only once) ----------
  useEffect(() => {
    const error = listQuery.error || detailQuery.error || createMetaQuery.error;
    if (!error) {
      lastErrorRef.current = '';
      return;
    }
    const message = error.message || 'Something went wrong';
    if (lastErrorRef.current === message) return;
    lastErrorRef.current = message;
    notification_alert('danger', message);
  }, [listQuery.error, detailQuery.error, createMetaQuery.error]);

  // ---------- Auto fill form in Update mode ----------
  useEffect(() => {
    if (mode === 'update' && detailQuery.data?.item) {
      const item = detailQuery.data.item;
      setForm({
        auction_id: String(item.auction_id),
        year: item.year_code || item.year,
        category_name: item.category_name || '',
        min_player: item.min_player === null ? '' : String(item.min_player),
        max_player: item.max_player === null ? '' : String(item.max_player),
        min_bid: item.min_bid === null ? '' : String(item.min_bid),
        increment: item.increment === null ? '' : String(item.increment),
      });
    }
  }, [mode, detailQuery.data]);

  // ---------- Mutations ----------
  const performSave = async (formData: CategoryForm, isUpdate: boolean) => {
    if (isUpdate && !resolvedCategoryId) throw new Error('Category ID is required');

    const payload = {
      ...(isUpdate && { id: resolvedCategoryId }),
      auction_id: Number(formData.auction_id),
      year: normalizeYearForBackend(formData.year),
      category_name: formData.category_name.trim(),
      min_player: convertToNumberOrNull(formData.min_player),
      max_player: convertToNumberOrNull(formData.max_player),
      min_bid: convertToNumberOrNull(formData.min_bid),
      increment: convertToNumberOrNull(formData.increment),
    };

    const json = await callCategoryApi(payload, isUpdate ? 'PUT' : 'POST');

    // Support both old backend (plain object) and new {success: true} format
    if (json && typeof json.success === 'boolean' && !json.success) {
      throw new Error(json.message || 'Failed to save');
    }

    return {
      success: true,
      message: isUpdate 
        ? 'Auction category updated successfully' 
        : 'Auction category created successfully',
      data: json,
    } as ProxySuccess<any>;
  };

  const createMutation = useMutation({
    mutationFn: (formData: CategoryForm) => performSave(formData, false),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['auction-category'] });
      notification_alert('success', result.message);
    },
    onError: (error: Error) => notification_alert('danger', error.message),
  });

  const updateMutation = useMutation({
    mutationFn: (formData: CategoryForm) => performSave(formData, true),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['auction-category'] });
      notification_alert('success', result.message);
    },
    onError: (error: Error) => notification_alert('danger', error.message),
  });

  // ---------- Computed Values ----------
  const years = useMemo(() => {
    if (mode === 'create') return createMetaQuery.data?.years || [];
    return detailQuery.data?.years || listQuery.data?.years || [];
  }, [mode, createMetaQuery.data, detailQuery.data, listQuery.data]);

  const effectiveSelectedYear = useMemo(() => {
    if (selectedYear) return selectedYear;
    return listQuery.data?.year || '';
  }, [selectedYear, listQuery.data?.year]);

  const auctions = useMemo(() => {
    if (mode === 'create') return createMetaQuery.data?.auctions || [];
    return detailQuery.data?.auctions || listQuery.data?.auctions || [];
  }, [mode, createMetaQuery.data, detailQuery.data, listQuery.data]);

  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    if (!form.category_name.trim()) errors.category_name = 'Category Name cannot be blank.';
    if (!form.auction_id.trim()) errors.auction_id = 'Auction ID cannot be blank.';
    if (!form.year.trim()) errors.year = 'Year cannot be blank.';
    return errors;
  }, [form]);

  const visibleValidationErrors = useMemo(() => {
    if (submitAttempted) {
      return validationErrors;
    }

    const visible: Record<string, string> = {};
    if (touchedRequiredFields.category_name && validationErrors.category_name) {
      visible.category_name = validationErrors.category_name;
    }
    if (touchedRequiredFields.auction_id && validationErrors.auction_id) {
      visible.auction_id = validationErrors.auction_id;
    }
    if (touchedRequiredFields.year && validationErrors.year) {
      visible.year = validationErrors.year;
    }

    return visible;
  }, [submitAttempted, touchedRequiredFields, validationErrors]);

  const canSubmit = useMemo(() => {
    if (!form.category_name.trim() || !form.auction_id.trim() || !form.year.trim()) return false;

    const minP = convertToNumberOrNull(form.min_player);
    const maxP = convertToNumberOrNull(form.max_player);
    const minB = convertToNumberOrNull(form.min_bid);
    const inc  = convertToNumberOrNull(form.increment);

    if (minP !== null && minP <= 0) return false;
    if (maxP !== null && maxP <= 0) return false;
    if (minP !== null && maxP !== null && maxP < minP) return false;
    if (minB !== null && minB <= 0) return false;
    if (inc !== null && inc <= 0) return false;

    return true;
  }, [form]);

  const setFormField = (field: keyof CategoryForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const touchField = (field: keyof CategoryForm) => {
    setTouchedRequiredFields((prev) => ({ ...prev, [field]: true }));
  };

  const submitWithValidation = async (submitFn: (formData: CategoryForm) => Promise<any>) => {
    setSubmitAttempted(true);

    if (!canSubmit) {
      const firstError = Object.values(validationErrors)[0] || 'Please fill required fields.';
      notification_alert('danger', firstError);
      throw new Error(firstError);
    }

    return submitFn(form);
  };

  const submitCreate = () => submitWithValidation(createMutation.mutateAsync);
  const submitUpdate = () => submitWithValidation(updateMutation.mutateAsync);
  const setCategoryContextById = (id: number) => setContext({ categoryId: id });
  const clearCategoryContext = () => useAuctionCategoryStore.getState().clearContext();

  // ==================== RETURN ====================
  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    selectedYear,
    effectiveSelectedYear,
    setSelectedYear,

    list: listQuery.data?.items || [],
    totalCount: listQuery.data?.total_count || 0,
    years,
    auctions,
    category: detailQuery.data?.item,

    form,
    setFormField,
    touchField,
    canSubmit,
    validationErrors,
    getValidationErrors: visibleValidationErrors,

    submitCreate,
    submitUpdate,

    isListLoading: listQuery.isLoading,
    isListFetching: listQuery.isFetching,
    isDetailLoading: detailQuery.isLoading || createMetaQuery.isLoading,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,

    refreshList: () => listQuery.refetch(),
    routes: AUCTION_CATEGORY_ROUTES,
    setCategoryContextById,
    clearCategoryContext,
  };
}