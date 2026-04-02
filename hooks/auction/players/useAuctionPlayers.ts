"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';
import { useTranslations } from 'next-intl';

export interface AuctionTeamOption {
  code: string;
  name: string;
}

export interface AuctionTeamPlayerItem {
  id: number;
  full_name?: string;
  emp_number: number | null;
  employee_id?: string | null;
  profile_picture?: string | null;
  category_name: string;
}

export interface AuctionUnsoldPlayerItem {
  id: number;
  emp_number: number | null;
  employee_id?: string | null;
  full_name?: string;
  category_name: string;
  status: string;
}


export interface AuctionYearOption {
  id?: number;
  year_code?: string;
  year?: string;
  status?: string;
}

export interface AuctionCategoryOption {
  id: number;
  category_name: string;
}

type ListData = {
  mode: 'team' | 'unsold' | 'add';
  year: string;
  years?: AuctionYearOption[];
  teams: AuctionTeamOption[];
  categories?: AuctionCategoryOption[];
  total_count?: number | null;
  page?: number;
  pageSize?: number;
  total_pages?: number;
  has_more?: boolean;
  items: AuctionTeamPlayerItem[] | AuctionUnsoldPlayerItem[];
};

type CreatePlayersData = {
  auction_id: number;
  year: string;
  category_id: number;
  created_count: number;
  created_items: Array<{ emp_number: number; employee_id?: string | null }>;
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

export type MedalConfig = {
  className: string;
  icon?: string;
  imageSrc?: string;
  imageAlt?: string;
};

const MEDAL_MAP: Record<string, MedalConfig> = {
  captain: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/captain.png`, imageAlt: 'Captain badge' },
  platinum: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/platinum.png`, imageAlt: 'Platinum medal' },
  gold: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/gold.png`, imageAlt: 'Gold medal' },
  silver: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/silver.png`, imageAlt: 'Silver medal' },
  bronze: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/bronze.png`, imageAlt: 'Bronze medal' },
  'grade a': { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/platinum.png`, imageAlt: 'Grade A platinum medal' },
  a: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/platinum.png`, imageAlt: 'Grade A platinum medal' },
  'grade b': { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/gold.png`, imageAlt: 'Grade B medal' },
  b: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/gold.png`, imageAlt: 'Grade B medal' },
  'grade c': { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/silver.png`, imageAlt: 'Grade C medal' },
  c: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/silver.png`, imageAlt: 'Grade C medal' },
  'grade d': { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/bronze.png`, imageAlt: 'Grade D medal' },
  d: { className: 'badge pt-0', imageSrc: `${ASSET_BASE}/img/medals/bronze.png`, imageAlt: 'Grade D medal' },
};

const getInitials = (fullName: string): string => {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

type UseAuctionPlayerCardLogicParams = {
  name: string;
  categoryName: string;
  profilePicture?: string | null;
};

export const useAuctionPlayerCardLogic = ({
  name,
  categoryName,
  profilePicture,
}: UseAuctionPlayerCardLogicParams) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);

  const imageSrc = useMemo(() => (profilePicture || '').trim(), [profilePicture]);
  const shouldShowImage = Boolean(imageSrc) && !hasImageError;
  const initials = useMemo(() => getInitials(name), [name]);
  const medalConfig = useMemo(() => {
    const normalized = (categoryName || '').toLowerCase().trim();
    return MEDAL_MAP[normalized] || null;
  }, [categoryName]);

  const onImageLoad = () => setIsImageLoaded(true);
  const onImageError = () => {
    setHasImageError(true);
    setIsImageLoaded(true);
  };

  return {
    imageSrc,
    shouldShowImage,
    initials,
    medalConfig,
    isImageLoaded,
    onImageLoad,
    onImageError,
  };
};

const AUCTION_PLAYER_ROUTES = {
  list: '/auction/players',
  add: '/auction/players/add',
} as const;

const getHeaders = () => {
  const token = getAccessToken() || '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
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

const getErrorMessageFromResponse = async (response: Response, fallback: string): Promise<string> => {
  try {
    const json = await response.json();
    return json?.message || fallback;
  } catch {
    return fallback;
  }
};

const callAuctionPlayersApi = async (payload: unknown): Promise<ListData | CreatePlayersData> => {
  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt auction players payload');
  }

  const body = encryptionEnabled ? { payload: encryptedPayload } : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.PLAYERS, {
    method: 'POST',
    credentials: 'include',
    headers: getHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(await getErrorMessageFromResponse(response, 'Request failed'));
  }

  const json = await response.json();
  const data = extractCleanData<ListData | CreatePlayersData>(json);

  if (typeof data === 'string') {
    return decryptIfEnabled(data) as ListData | CreatePlayersData;
  }

  return data;
};


export function useAuctionPlayers(mode: 'list' | 'add') {
  const ta = useTranslations('auction');
  const queryClient = useQueryClient();
  const lastErrorRef = useRef('');

  // Shared state
  const [year, setYear] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [debouncedPlayerName, setDebouncedPlayerName] = useState('');

  // Custom paging logic
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [manualLoadMore, setManualLoadMore] = useState(false);
  // Keep page size stable across pages to avoid skipping records in page-based APIs.
  const pageSize = 9;

  // Add page state
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [selectedPlayerMap, setSelectedPlayerMap] = useState<Record<string, { employee_id: string; full_name: string }>>({});

  // Infinite scroll sentinel for list page
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedPlayerName(playerName.trim());
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [playerName]);

  useEffect(() => {
    if (mode !== 'list') return;
    setInitialLoadDone(false);
    setManualLoadMore(false);
  }, [mode, year, categoryId, debouncedPlayerName]);

  // Queries
  const listQuery = useInfiniteQuery<ListData, Error>({
    queryKey: ['auction-players', 'team-list', year, categoryId, debouncedPlayerName],
    enabled: mode === 'list',
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const result = await callAuctionPlayersApi({
        mode: 'team',
        year: year || undefined,
        category_id: categoryId || undefined,
        player_name: debouncedPlayerName || undefined,
        page: pageParam as number,
        pageSize,
      });
      return result as ListData;
    },
    getNextPageParam: (lastPage) => {
      if (typeof lastPage.has_more === 'boolean') {
        return lastPage.has_more ? (lastPage.page ?? 1) + 1 : undefined;
      }

      const p = lastPage.page ?? 1;
      const tp = lastPage.total_pages ?? 1;
      return p < tp ? p + 1 : undefined;
    },
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  const addQuery = useQuery<ListData, Error>({
    queryKey: ['auction-players', 'add-list', year, debouncedPlayerName],
    enabled: mode === 'add',
    queryFn: async () => {
      const result = await callAuctionPlayersApi({
        mode: 'add',
        year: year || undefined,
        player_name: debouncedPlayerName || undefined,
      });
      return result as ListData;
    },
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  const assignPlayersMutation = useMutation<CreatePlayersData, Error, { category_id: number; employee_ids: string[] }>({
    mutationFn: async (payload) => {
      const result = await callAuctionPlayersApi({
        year: year || undefined,
        category_id: payload.category_id,
        employee_ids: payload.employee_ids,
      });
      return result as CreatePlayersData;
    },
    onSuccess: (data) => {
      notification_alert('success', `${ta('players.add.addedSuccessPrefix')} ${data.created_count} ${ta('players.add.addedSuccessSuffix')}`);
      void queryClient.invalidateQueries({ queryKey: ['auction-players'] });
    },
  });

  // Error notification
  useEffect(() => {
    const error = listQuery.error || addQuery.error || assignPlayersMutation.error;
    if (!error) {
      lastErrorRef.current = '';
      return;
    }
    const message = error.message || 'Something went wrong';
    if (message === lastErrorRef.current) return;
    lastErrorRef.current = message;
    notification_alert('danger', message);
  }, [listQuery.error, addQuery.error, assignPlayersMutation.error]);

  // List page logic
  const categories = useMemo(() => {
    if (mode === 'list') {
      return listQuery.data?.pages[0]?.categories || [];
    }
    return addQuery.data?.categories || [];
  }, [mode, listQuery.data?.pages, addQuery.data?.categories]);

  const years = useMemo(() => {
    if (mode === 'list') {
      return listQuery.data?.pages[0]?.years || [];
    }
    return [];
  }, [mode, listQuery.data?.pages]);

  const effectiveYear = useMemo(() => {
    if (year) return year;
    return listQuery.data?.pages?.[0]?.year || '';
  }, [year, listQuery.data?.pages]);

  const teamPlayers = useMemo(() => {
    return (listQuery.data?.pages.flatMap((p) => p.items) as AuctionTeamPlayerItem[]) || [];
  }, [listQuery.data?.pages]);

  const unsoldPlayers = useMemo(() => {
    return (addQuery.data?.items as AuctionUnsoldPlayerItem[] | undefined) || [];
  }, [addQuery.data?.items]);

  const totalCount = mode === 'add'
    ? (addQuery.data?.total_count || 0)
    : (listQuery.data?.pages[0]?.total_count ?? null);

  const isLoading = mode === 'add'
    ? addQuery.isLoading || addQuery.isFetching
    : listQuery.isLoading;

  // Add page logic
  const availablePlayers = useMemo(
    () => unsoldPlayers.filter(
      (p) => p.employee_id !== null && p.employee_id !== undefined && !selectedEmployeeIds.includes(String(p.employee_id)),
    ),
    [unsoldPlayers, selectedEmployeeIds],
  );

  const selectedPlayers = useMemo(
    () => selectedEmployeeIds.map((id) => selectedPlayerMap[id]).filter(Boolean),
    [selectedEmployeeIds, selectedPlayerMap]
  );

  const addPlayer = useCallback((employeeId: string, playerNameText: string) => {
    setSelectedEmployeeIds((prev) => (prev.includes(employeeId) ? prev : [...prev, employeeId]));
    setSelectedPlayerMap((prev) => ({
      ...prev,
      [employeeId]: { employee_id: employeeId, full_name: playerNameText },
    }));
  }, []);

  const removePlayer = useCallback((employeeId: string) => {
    setSelectedEmployeeIds((prev) => prev.filter((id) => id !== employeeId));
    setSelectedPlayerMap((prev) => {
      const next = { ...prev };
      delete next[employeeId];
      return next;
    });
  }, []);

  const submit = async () => {
    if (!selectedCategory || selectedEmployeeIds.length === 0) return;
    await assignPlayersMutation.mutateAsync({
      category_id: Number(selectedCategory),
      employee_ids: selectedEmployeeIds,
    });
    setSelectedEmployeeIds([]);
    setSelectedPlayerMap({});
  };

  // Infinite scroll for list page
  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      // Only trigger infinite scroll after manual load more is done
      if (!initialLoadDone || !manualLoadMore) return;
      const entry = entries[0];

      if (entry.isIntersecting && listQuery.hasNextPage && !listQuery.isFetchingNextPage) {
        void listQuery.fetchNextPage();
      }
    },
    [listQuery.hasNextPage, listQuery.isFetchingNextPage, listQuery.fetchNextPage, initialLoadDone, manualLoadMore],
  );

  useEffect(() => {
    if (mode !== 'list') return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new window.IntersectionObserver(handleIntersect, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect, mode]);

  // Mark initial load as done after first page loads
  useEffect(() => {
    if (mode !== 'list') return;
    if (!initialLoadDone && listQuery.data?.pages?.length === 1 && !listQuery.isLoading) {
      setInitialLoadDone(true);
    }
  }, [listQuery.data?.pages?.length, listQuery.isLoading, mode, initialLoadDone]);

  // Manual load more handler
  const handleManualLoadMore = async () => {
    setManualLoadMore(true);
    await listQuery.fetchNextPage();
  };

  return {
    // List page
    year,
    effectiveYear,
    setYear,
    categoryId,
    setCategoryId,
    categories,
    years,
    playerName,
    setPlayerName,
    teamPlayers,
    totalCount,
    isLoading,
    hasNextPage: listQuery.hasNextPage,
    isFetchingMore: listQuery.isFetchingNextPage,
    fetchNextPage: listQuery.fetchNextPage,
    routes: AUCTION_PLAYER_ROUTES,
    sentinelRef,
    // New for paging
    initialLoadDone,
    manualLoadMore,
    handleManualLoadMore,

    // Add page
    selectedCategory,
    setSelectedCategory,
    availablePlayers,
    selectedPlayers,
    addPlayer,
    removePlayer,
    submit,
    selectedEmployeeIdsCount: selectedEmployeeIds.length,
    isAssigning: assignPlayersMutation.isPending,
  };
}
