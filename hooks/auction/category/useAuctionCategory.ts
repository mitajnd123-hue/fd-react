"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { useAuctionCategoryStore } from '@/stores/useAuctionCategoryStore';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { CategoryForm, HookMode, ListData, DetailData, ProxySuccess } from './interface/auctionCategoryInterface';
import { getAuctionHeaders, getAuctionErrorMessage, normalizeYearForBackend, convertToNullableNumber, buildEncryptedBody, extractAuctionCleanData, AUCTION_CATEGORY_ROUTES, getAuctionMessage, setAuctionGuardAlert, consumeAuctionGuardAlert, AUCTION_INVALID_ACCESS_MSG } from '@/hooks/auction/auctionHookUtils';

// ==================== API CALLER ====================

const callCategoryApi = async <T>(payload: unknown, method: 'POST' = 'POST'): Promise<T> => {
  const body = buildEncryptedBody(payload, 'auction category payload');

  const response = await fetchWithAuthGuard(API_ENDPOINTS.AUCTION.CATEGORY, {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers: getAuctionHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await getAuctionErrorMessage(response, 'Request failed'));
  }

  const json = await response.json();
  return extractAuctionCleanData<T>(json as Record<string, unknown>);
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
  const t = useTranslations();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { context, isInitialized, initializeContext, setContext } = useAuctionCategoryStore();
  const resolvedCategoryId = categoryId ?? context?.categoryId ?? null;
  const isProtectedMode = mode === 'view' || mode === 'update';
  const shouldRedirect = isInitialized && isProtectedMode && !resolvedCategoryId;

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
    const pendingAlert = consumeAuctionGuardAlert();
    if (pendingAlert) notification_alert('warning', pendingAlert);
  }, [mode]);

  // Redirect if trying to view/update without ID
  useEffect(() => {
    if (!shouldRedirect) return;
    setAuctionGuardAlert(t('auction.notifications.error.invalidPageAccess'));
    router.replace(AUCTION_CATEGORY_ROUTES.list);
  }, [shouldRedirect, router, t]);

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
    queryFn: () => callCategoryApi<ListData>({ page, pageSize, year: selectedYear.trim() || undefined }),
    ...queryConfig,
    refetchOnMount: true,
  });

  const detailQuery = useQuery<DetailData, Error>({
    queryKey: ['auction-category', 'detail', resolvedCategoryId],
    enabled: (mode === 'view' || mode === 'update') && !!resolvedCategoryId,
    queryFn: () => callCategoryApi<DetailData>({ category_id: resolvedCategoryId }),
    ...queryConfig,
  });

  const createMetaQuery = useQuery<ListData, Error>({
    queryKey: ['auction-category', 'meta'],
    enabled: mode === 'create',
    queryFn: () => callCategoryApi<ListData>({ page: 1, pageSize: 1 }),
    ...queryConfig,
  });

  // ---------- Error Toast (only once) ----------
  useEffect(() => {
    const error = listQuery.error || detailQuery.error || createMetaQuery.error;
    if (!error) {
      lastErrorRef.current = '';
      return;
    }

    const message = getAuctionMessage(error, 'Something went wrong');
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
      min_player: convertToNullableNumber(formData.min_player),
      max_player: convertToNullableNumber(formData.max_player),
      min_bid: convertToNullableNumber(formData.min_bid),
      increment: convertToNullableNumber(formData.increment),
    };

    const json = await callCategoryApi<Record<string, unknown>>(payload, 'POST');

    // Support both old backend (plain object) and new {success: true} format
    if (json && typeof (json as { success?: boolean }).success === 'boolean' && !(json as { success: boolean }).success) {
      throw new Error((json as { message?: string }).message || t('auction.notifications.error.categorySaveFailed'));
    }

    return {
      success: true,
      message: isUpdate
        ? t('auction.notifications.success.categoryUpdateSuccess')
        : t('auction.notifications.success.categoryCreateSuccess'),
      data: json,
    } as ProxySuccess<any>;
  };

  const createMutation = useMutation({
    mutationFn: (formData: CategoryForm) => performSave(formData, false),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['auction-category'] });
      notification_alert('success', result.message || t('auction.notifications.success.categoryCreateSuccess'));
    },
    onError: (error: Error) => notification_alert('danger', getAuctionMessage(error, t('auction.notifications.error.categorySaveFailed'))),
  });

  const updateMutation = useMutation({
    mutationFn: (formData: CategoryForm) => performSave(formData, true),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['auction-category'] });
      notification_alert('success', result.message || t('auction.notifications.success.categoryUpdateSuccess'));
    },
    onError: (error: Error) => notification_alert('danger', getAuctionMessage(error, t('auction.notifications.error.categorySaveFailed'))),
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
    if (!form.category_name.trim()) errors.category_name = t('auction.validation.categoryNameRequired');
    if (!form.auction_id.trim()) errors.auction_id = t('auction.validation.auctionIdRequired');
    if (!form.year.trim()) errors.year = t('auction.validation.yearRequired');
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

    const minP = convertToNullableNumber(form.min_player);
    const maxP = convertToNullableNumber(form.max_player);
    const minB = convertToNullableNumber(form.min_bid);
    const inc = convertToNullableNumber(form.increment);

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
      notification_alert('danger', firstError, t('auction.notifications.error.error'));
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

    isGuardChecking: !isInitialized && (mode === 'view' || mode === 'update'),
    shouldBlockRender: shouldRedirect,

    refreshList: () => listQuery.refetch(),
    routes: AUCTION_CATEGORY_ROUTES,
    setCategoryContextById,
    clearCategoryContext,
  };
}