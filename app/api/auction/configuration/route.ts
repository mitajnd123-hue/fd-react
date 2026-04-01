import { NextRequest, NextResponse } from 'next/server';

import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendApiResponse {
  status: string;
  message: string;
  timestamp: string;
  code: number;
  data: unknown;
}

type AuctionConfigurationRequestBody = {
  payload?: string;
  id?: number | string;
  page?: number | string;
  pageSize?: number | string;
  name?: string;
  year?: string;
  point_per_team?: number | string;
  min_bid?: number | string;
  bid_increase_by?: number | string;
  max_player_per_team?: number | string;
  min_player_per_team?: number | string;
  min_female_player_per_team?: number | string;
  min_male_player_per_team?: number | string;
  status?: string;
  current_status?: string;
};

const getToken = (request: NextRequest): string | null => {
  const authHeader = request.headers.get('authorization');
  const bearer = authHeader?.replace('Bearer ', '').trim();
  const cookieToken = request.cookies.get('access_token')?.value;
  return bearer || cookieToken || null;
};

const handleApiError = (error: unknown, fallbackMessage: string) => {
  if (error instanceof ApiError) {
    return NextResponse.json(errorResponse(error.message, error.statusCode, error.errors), {
      status: error.statusCode || 500,
    });
  }

  return NextResponse.json(errorResponse(fallbackMessage, 500), { status: 500 });
};

const toTrimmedString = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const toNullableNumberValue = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toNullableIntValue = (value: unknown): number | null => {
  const parsed = toNullableNumberValue(value);
  if (parsed === null) return null;
  return Math.trunc(parsed);
};

const toOptionalPositiveIntString = (value: unknown): string => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return '';
  return String(Math.trunc(parsed));
};

const normalizeYearForBackend = (value: string): string => {
  const year = value.trim();
  if (!year) return '';

  const displayMatch = year.match(/^(\d{4})-(\d{4})$/);
  if (displayMatch) {
    return `${displayMatch[1]}${displayMatch[2].slice(2)}`;
  }

  return year;
};

const parseBodyInput = (body: AuctionConfigurationRequestBody): AuctionConfigurationRequestBody | null => {
  if (!isEncryptionEnabled()) return body;
  if (!body?.payload) return null;

  const decrypted = decryptIfEnabled(body.payload);
  if (typeof decrypted === 'string') return null;

  return decrypted as AuctionConfigurationRequestBody;
};

const buildParams = (input: AuctionConfigurationRequestBody): URLSearchParams => {
  const params = new URLSearchParams();
  const id = toOptionalPositiveIntString(input.id);
  const page = toOptionalPositiveIntString(input.page);
  const pageSize = toOptionalPositiveIntString(input.pageSize);

  if (id) params.set('id', id);
  if (page) params.set('page', page);
  if (pageSize) params.set('pageSize', pageSize);

  return params;
};

export async function GET(request: NextRequest) {
  try {
    const token = getToken(request) || '';
    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const { searchParams } = new URL(request.url);
    const params = buildParams({
      id: searchParams.get('id') || undefined,
      page: searchParams.get('page') || undefined,
      pageSize: searchParams.get('pageSize') || undefined,
    });

    const isSingle = params.has('id');
    const endpoint = isSingle
      ? `${BACKEND_API_ENDPOINTS.AUCTION.GET_AUCTION}?${params.toString()}`
      : (params.toString() ? `${BACKEND_API_ENDPOINTS.AUCTION.LIST_AUCTIONS}?${params.toString()}` : BACKEND_API_ENDPOINTS.AUCTION.LIST_AUCTIONS);

    const backendResponse = await httpClient.get<BackendApiResponse>(endpoint, { token });
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction configuration fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch auction configuration');
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request) || '';
    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const body = (await request.json()) as AuctionConfigurationRequestBody;
    const input = parseBodyInput(body);

    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const params = buildParams(input);
    const isSingle = params.has('id');
    const endpoint = isSingle
      ? `${BACKEND_API_ENDPOINTS.AUCTION.GET_AUCTION}?${params.toString()}`
      : (params.toString() ? `${BACKEND_API_ENDPOINTS.AUCTION.LIST_AUCTIONS}?${params.toString()}` : BACKEND_API_ENDPOINTS.AUCTION.LIST_AUCTIONS);

    const backendResponse = await httpClient.get<BackendApiResponse>(endpoint, { token });
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction configuration fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to process auction configuration request');
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = getToken(request) || '';
    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const body = (await request.json()) as AuctionConfigurationRequestBody;
    const input = parseBodyInput(body);
    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const payload = isEncryptionEnabled() && body.payload
      ? { payload: body.payload }
      : {
          id: Number(input.id),
          name: toTrimmedString(input.name),
          year: normalizeYearForBackend(toTrimmedString(input.year)),
          point_per_team: toNullableNumberValue(input.point_per_team),
          min_bid: toNullableNumberValue(input.min_bid),
          bid_increase_by: toNullableNumberValue(input.bid_increase_by),
          max_player_per_team: toNullableIntValue(input.max_player_per_team),
          min_player_per_team: toNullableIntValue(input.min_player_per_team),
          min_female_player_per_team: toNullableIntValue(input.min_female_player_per_team),
          min_male_player_per_team: toNullableIntValue(input.min_male_player_per_team),
          status: toTrimmedString(input.status),
          current_status: toTrimmedString(input.current_status),
        };

    const backendResponse = await httpClient.put<BackendApiResponse>(BACKEND_API_ENDPOINTS.AUCTION.UPDATE_AUCTION, payload, { token });
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction configuration updated successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to update auction configuration');
  }
}
