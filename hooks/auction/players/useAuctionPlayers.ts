"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { notification_alert } from '@/utils/notifications';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { useTranslations } from 'next-intl';
import { AuctionTeamPlayerItem, AuctionUnsoldPlayerItem, CreatePlayersData, ListData, MedalConfig, UseAuctionPlayerCardLogicParams } from './interface/auctionPlayersInterface';
import { getAuctionHeaders, getAuctionErrorMessage, buildEncryptedBody, extractAuctionCleanData, AUCTION_PLAYER_ROUTES, getAuctionMessage } from '@/hooks/auction/auctionHookUtils';

// ==================== CONSTANTS ====================

const medal = (img: string, alt: string): MedalConfig => ({
  className: 'pt-0',
  imageSrc: `${ASSET_BASE}/img/medals/${img}.png`,
  imageAlt: alt,
});

const MEDAL_MAP: Record<string, MedalConfig> = {
  captain: medal('captain', 'Captain badge'),
  platinum: medal('platinum', 'Platinum medal'),
  gold: medal('gold', 'Gold medal'),
  silver: medal('silver', 'Silver medal'),
  bronze: medal('bronze', 'Bronze medal'),
  'grade a': medal('platinum', 'Grade A platinum medal'),
  a: medal('platinum', 'Grade A platinum medal'),
  'grade b': medal('gold', 'Grade B medal'),
  b: medal('gold', 'Grade B medal'),
  'grade c': medal('silver', 'Grade C medal'),
  c: medal('silver', 'Grade C medal'),
  'grade d': medal('bronze', 'Grade D medal'),
  d: medal('bronze', 'Grade D medal'),
};

// ==================== HELPER FUNCTIONS ====================

const getInitials = (fullName: string): string => {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
// ==================== CARD LOGIC HOOK ====================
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

// ==================== QUERY CONFIG ====================

const PLAYER_QUERY_OPTIONS = {
  staleTime: 60_000,
  refetchOnMount: false as const,
  refetchOnWindowFocus: false as const,
  refetchOnReconnect: false as const,
  retry: 1,
} as const;

// ==================== API FUNCTIONS ====================

const callAuctionPlayersApi = async (payload: unknown): Promise<ListData | CreatePlayersData> => {
  const body = buildEncryptedBody(payload, 'auction players payload');

  const response = await fetchWithAuthGuard(API_ENDPOINTS.AUCTION.PLAYERS, {
    method: 'POST',
    credentials: 'include',
    headers: getAuctionHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(await getAuctionErrorMessage(response, 'Request failed'));
  }

  const json = await response.json();
  return extractAuctionCleanData<ListData | CreatePlayersData>(json as Record<string, unknown>);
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
    ...PLAYER_QUERY_OPTIONS,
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
    ...PLAYER_QUERY_OPTIONS,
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

    const message = getAuctionMessage(error, ta('notifications.error.somethingWentWrong'));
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
