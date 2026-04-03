"use client";

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { AuctionConfigurationResponseData, AuctionConfigurationItem } from './interface/auctionConfigurationInterface';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { getAuctionHeaders, getAuctionErrorMessage, normalizeYearForBackend, buildEncryptedBody, extractAuctionCleanData, AUCTION_CONFIGURATION_ROUTES } from '@/hooks/auction/auctionHookUtils';

// ==================== CONSTANTS ====================

// De-duplicate concurrent detail requests (helps with React Strict Mode remounts in dev).
const configurationDetailInFlight = new Map<number, Promise<AuctionConfigurationItem>>();

// ==================== API FUNCTIONS ====================

const callAuctionConfigurationApi = async (payload: {
  page: number;
  pageSize: number;
}): Promise<AuctionConfigurationResponseData> => {
  const body = buildEncryptedBody(payload, 'auction configuration payload');

  const response = await fetchWithAuthGuard(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: getAuctionHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await getAuctionErrorMessage(response, 'Failed to fetch auction configurations'));
  }

  const json = await response.json();
  const data = extractAuctionCleanData<AuctionConfigurationResponseData | string>(json as Record<string, unknown>);

  if (typeof data === 'string') {
    return decryptIfEnabled(data) as unknown as AuctionConfigurationResponseData;
  }

  return data;
};

async function fetchAuctionConfigurationById(id: number, signal?: AbortSignal): Promise<AuctionConfigurationItem> {
  const body = buildEncryptedBody({ id }, 'auction configuration detail payload');

  const response = await fetchWithAuthGuard(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: getAuctionHeaders(),
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new Error(await getAuctionErrorMessage(response, 'Failed to fetch auction configuration detail'));
  }

  const json = await response.json();
  const data = extractAuctionCleanData<{ item: AuctionConfigurationItem }>(json as Record<string, unknown>);
  return data.item;
}

export async function getAuctionConfigurationById(id: number, signal?: AbortSignal): Promise<AuctionConfigurationItem> {
  if (signal) {
    return fetchAuctionConfigurationById(id, signal);
  }

  const existing = configurationDetailInFlight.get(id);
  if (existing) {
    return existing;
  }

  const request = fetchAuctionConfigurationById(id)
    .finally(() => {
      configurationDetailInFlight.delete(id);
    });

  configurationDetailInFlight.set(id, request);
  return request;
}

export async function updateAuctionConfiguration(payload: AuctionConfigurationItem): Promise<void> {
  const requestPayload = {
    id: payload.id,
    name: payload.name,
    year: normalizeYearForBackend(payload.year),
    point_per_team: payload.point_per_team,
    min_bid: payload.min_bid,
    bid_increase_by: payload.bid_increase_by,
    max_player_per_team: payload.max_player_per_team,
    min_player_per_team: payload.min_player_per_team,
    min_female_player_per_team: payload.min_female_player_per_team,
    min_male_player_per_team: payload.min_male_player_per_team,
    status: payload.status,
    current_status: payload.current_status || '',
  };

  const body = buildEncryptedBody(requestPayload, 'auction configuration update payload');
  const response = await fetchWithAuthGuard(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: getAuctionHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await getAuctionErrorMessage(response, 'Failed to update auction configuration'));
  }

  notification_alert('success', 'Configuration updated successfully');
}

// ==================== EXPORTED HOOK ====================

export function useAuctionConfiguration(initialPageSize = 10) {
  const clearContext = useAuctionConfigurationStore((state) => state.clearContext);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    clearContext();
  }, [clearContext]);

  const listQuery = useQuery<AuctionConfigurationResponseData, Error>({
    queryKey: ['auction-configuration', page, pageSize],
    queryFn: () => callAuctionConfigurationApi({ page, pageSize }),
    staleTime: 60_000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  const list = useMemo(() => listQuery.data?.items || [], [listQuery.data?.items]);
  const totalCount = listQuery.data?.total_count || 0;

  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    routes: AUCTION_CONFIGURATION_ROUTES,
    list,
    totalCount,
    isLoading: listQuery.isLoading || listQuery.isFetching,
    error: listQuery.error,
  };
}
