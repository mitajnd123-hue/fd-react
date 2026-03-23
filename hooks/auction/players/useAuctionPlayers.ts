"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';

export interface AuctionTeamOption {
  code: string;
  name: string;
}

export interface AuctionTeamPlayerItem {
  id: number;
  full_name?: string;
  emp_number: number | null;
  name: string;
  category_name: string;
  profile_picture: string | null;
}

export interface AuctionUnsoldPlayerItem {
  id: number;
  emp_number: number | null;
  name: string;
  category_name: string;
  status: string;
  profile_picture: string | null;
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
  total_count: number;
  page?: number;
  pageSize?: number;
  total_pages?: number;
  items: AuctionTeamPlayerItem[] | AuctionUnsoldPlayerItem[];
};

type CreatePlayersData = {
  auction_id: number;
  year: string;
  category_id: number;
  created_count: number;
  created_items: Array<{ emp_number: number }>;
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
    headers: { 'Content-Type': 'application/json' },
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
// ...existing code...


export function useAuctionPlayers(mode: 'list' | 'add') {
  const router = useRouter();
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
  // pageSize: 9 for first load, 15 for next, then always 15
  // Use a ref to lock the first pageSize to 9 for the first fetch only
  const firstLoadRef = useRef(true);
  const pageSize = firstLoadRef.current ? 9 : 15;

  // Add page state
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEmpNumbers, setSelectedEmpNumbers] = useState<number[]>([]);
  const [selectedPlayerMap, setSelectedPlayerMap] = useState<Record<number, { emp_number: number; name: string }>>({});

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
    firstLoadRef.current = true;
    setInitialLoadDone(false);
    setManualLoadMore(false);
  }, [mode, year, categoryId, debouncedPlayerName]);

  // Queries
  const listQuery = useInfiniteQuery<ListData, Error>({
    queryKey: ['auction-players', 'team-list', year, categoryId, debouncedPlayerName],
    enabled: mode === 'list',
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      // Use 9 for first page, 15 for subsequent
      let effectivePageSize = 15;
      if (pageParam === 1 && firstLoadRef.current) {
        effectivePageSize = 9;
      }
      const result = await callAuctionPlayersApi({
        mode: 'team',
        year: year || undefined,
        category_id: categoryId || undefined,
        player_name: debouncedPlayerName || undefined,
        page: pageParam as number,
        pageSize: effectivePageSize,
      });
      // After first fetch, always use 15
      if (pageParam === 1 && firstLoadRef.current) {
        firstLoadRef.current = false;
      }
      return result as ListData;
    },
    getNextPageParam: (lastPage) => {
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

  const assignPlayersMutation = useMutation<CreatePlayersData, Error, { category_id: number; emp_numbers: number[] }>({
    mutationFn: async (payload) => {
      const result = await callAuctionPlayersApi({
        year: year || undefined,
        category_id: payload.category_id,
        emp_numbers: payload.emp_numbers,
      });
      return result as CreatePlayersData;
    },
    onSuccess: (data) => {
      notification_alert('success', `Players added: ${data.created_count}`);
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
  const teams = useMemo(() => {
    if (mode === 'add') return addQuery.data?.teams || [];
    return listQuery.data?.pages[0]?.teams || [];
  }, [mode, listQuery.data?.pages, addQuery.data?.teams]);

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
    : (listQuery.data?.pages[0]?.total_count || 0);

  const isLoading = mode === 'add'
    ? addQuery.isLoading || addQuery.isFetching
    : listQuery.isLoading;

  const goToAddPage = () => router.push('/auction/players/add');
  const goToListPage = () => router.push('/auction/players');

  // Add page logic
  const availablePlayers = useMemo(
    () => unsoldPlayers.filter(
      (p) => p.emp_number !== null && !selectedEmpNumbers.includes(Number(p.emp_number)),
    ),
    [unsoldPlayers, selectedEmpNumbers],
  );

  const selectedPlayers = useMemo(
    () => selectedEmpNumbers.map((num) => selectedPlayerMap[num]).filter(Boolean),
    [selectedEmpNumbers, selectedPlayerMap]
  );

  const addPlayer = useCallback((empNumber: number, playerNameText: string) => {
    setSelectedEmpNumbers((prev) => (prev.includes(empNumber) ? prev : [...prev, empNumber]));
    setSelectedPlayerMap((prev) => ({
      ...prev,
      [empNumber]: { emp_number: empNumber, name: playerNameText },
    }));
  }, []);

  const removePlayer = useCallback((empNumber: number) => {
    setSelectedEmpNumbers((prev) => prev.filter((n) => n !== empNumber));
    setSelectedPlayerMap((prev) => {
      const next = { ...prev };
      delete next[empNumber];
      return next;
    });
  }, []);

  const submit = async () => {
    if (!selectedCategory || selectedEmpNumbers.length === 0) return;
    await assignPlayersMutation.mutateAsync({
      category_id: Number(selectedCategory),
      emp_numbers: selectedEmpNumbers,
    });
    setSelectedEmpNumbers([]);
    setSelectedPlayerMap({});
  };

  // Infinite scroll for list page
  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      // Only trigger infinite scroll after manual load more is done
      if (!initialLoadDone || !manualLoadMore) return;
      if (entries[0].isIntersecting && listQuery.hasNextPage && !listQuery.isFetchingNextPage) {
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
    goToAddPage,
    goToListPage,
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
    selectedEmpNumbersCount: selectedEmpNumbers.length,
    isAssigning: assignPlayersMutation.isPending,
  };
}
