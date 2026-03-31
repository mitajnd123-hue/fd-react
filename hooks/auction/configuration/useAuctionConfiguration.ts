"use client";

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { notification_alert } from '@/utils/notifications';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';

export interface AuctionConfigurationItem {
  id: number;
  name: string;
  year: string;
  point_per_team: number | null;
  min_bid: number | null;
  bid_increase_by: number | null;
  max_player_per_team: number | null;
  min_player_per_team: number | null;
  min_female_player_per_team: number | null;
  min_male_player_per_team: number | null;
  status: string;
  current_status: string | null;
}

type AuctionConfigurationResponseData = {
  total_count: number;
  page: number;
  pageSize: number;
  items: AuctionConfigurationItem[];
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

type ApiResponse<T> = SuccessResponse<T> | BackendResponse<T> | T;

const AUCTION_CONFIGURATION_ROUTES = {
  list: '/auction/config',
  edit: '/auction/config/edit',
} as const;

const getHeaders = () => {
  const token = getAccessToken() || '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

// De-duplicate concurrent detail requests (helps with React Strict Mode remounts in dev).
const configurationDetailInFlight = new Map<number, Promise<AuctionConfigurationItem>>();

const extractData = <T>(json: ApiResponse<T>): T => {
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

const normalizeYearForBackend = (value: string): string => {
  const year = value.trim();
  const match = year.match(/^(\d{4})-(\d{4})$/);
  if (!match) {
    return year;
  }

  return `${match[1]}${match[2].slice(2)}`;
};

const getErrorMessageFromResponse = async (response: Response, fallback: string): Promise<string> => {
  try {
    const json = await response.json();
    return json?.message || fallback;
  } catch {
    return fallback;
  }
};

const callAuctionConfigurationApi = async (payload: {
  page: number;
  pageSize: number;
}): Promise<AuctionConfigurationResponseData> => {
  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(payload) : payload;

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt auction configuration payload');
  }

  const requestBody = encryptionEnabled
    ? { payload: encryptedPayload }
    : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: getHeaders(),
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessageFromResponse(response, 'Failed to fetch auction configurations'));
  }

  const json = await response.json();
  const data = extractData<AuctionConfigurationResponseData | string>(json);

  if (typeof data === 'string') {
    return decryptIfEnabled(data) as unknown as AuctionConfigurationResponseData;
  }

  return data;
};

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

async function fetchAuctionConfigurationById(id: number, signal?: AbortSignal): Promise<AuctionConfigurationItem> {
  const encryptionEnabled = isEncryptionEnabled();
  const requestPayload = { id };
  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(requestPayload) : requestPayload;

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt auction configuration detail payload');
  }

  const body = encryptionEnabled
    ? { payload: encryptedPayload }
    : requestPayload;

  const response = await fetch(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: getHeaders(),
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessageFromResponse(response, 'Failed to fetch auction configuration detail'));
  }

  const json = await response.json();
  const data = extractData<{ item: AuctionConfigurationItem } | string>(json);

  if (typeof data === 'string') {
    throw new Error('Invalid auction configuration detail payload');
  }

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
  const encryptionEnabled = isEncryptionEnabled();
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

  const encryptedPayload = encryptionEnabled ? encryptIfEnabled(requestPayload) : requestPayload;

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt auction configuration update payload');
  }

  const body = encryptionEnabled ? { payload: encryptedPayload } : requestPayload;
  const response = await fetch(API_ENDPOINTS.AUCTION.CONFIGURATION, {
    method: 'PUT',
    credentials: 'include',
    cache: 'no-store',
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessageFromResponse(response, 'Failed to update auction configuration'));
  }

  notification_alert('success', 'Configuration updated successfully');
}
