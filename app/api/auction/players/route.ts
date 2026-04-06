import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface BackendApiResponse {
  status: string;
  message: string;
  timestamp: string;
  code: number;
  data: any;
}

type AuctionPlayersRequestBody = {
  payload?: string;
  mode?: 'team' | 'unsold' | 'add';
  year?: string;
  team?: string;
  category_id?: number | string;
  player_name?: string;
  page?: number | string;
  pageSize?: number | string;
  auction_id?: number | string;
  employee_ids?: any;
  employee_id?: any;
};

const toTrimmedString = (value: any): string => (typeof value === 'string' ? value.trim() : '');

const toOptionalPositiveIntString = (value: any): string => {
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

const parseBodyInput = (body: AuctionPlayersRequestBody): AuctionPlayersRequestBody | null => {
  if (!isEncryptionEnabled()) return body;
  if (!body?.payload) return null;
  const decrypted = decryptIfEnabled(body.payload);
  if (typeof decrypted === 'string') return null;
  return decrypted as AuctionPlayersRequestBody;
};

const buildListPayload = (input: AuctionPlayersRequestBody) => {
  const mode = toTrimmedString(input.mode || 'team').toLowerCase();
  const year = normalizeYearForBackend(toTrimmedString(input.year));
  const team = toTrimmedString(input.team).toUpperCase();
  const categoryId = toOptionalPositiveIntString(input.category_id);
  const playerName = toTrimmedString(input.player_name);
  const auctionId = toTrimmedString(input.auction_id);
  const page = toOptionalPositiveIntString(input.page);
  const pageSize = toOptionalPositiveIntString(input.pageSize);

  return {
    mode: mode === 'unsold' ? 'unsold' : mode === 'add' ? 'add' : 'team',
    year,
    team,
    category_id: categoryId,
    player_name: playerName,
    auction_id: auctionId,
    page,
    pageSize,
  };
};

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const body = (await request.json()) as AuctionPlayersRequestBody;
    const input = parseBodyInput(body);
    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const rawEmployeeIds = input.employee_ids ?? input.employee_id;
    const normalizedTeam = toTrimmedString(input.team).toUpperCase();
    const normalizedCategoryId = toOptionalPositiveIntString(input.category_id);
    const normalizedYear = normalizeYearForBackend(toTrimmedString(input.year));
    const normalizedAuctionId = toTrimmedString(input.auction_id);
    const hasCreateIntent = rawEmployeeIds != null && (
      !!normalizedTeam || !!normalizedCategoryId
    );

    if (hasCreateIntent) {
      const payload: AuctionPlayersRequestBody | { payload: string } = isEncryptionEnabled() && body.payload
        ? { payload: body.payload }
        : {
          team: normalizedTeam,
          category_id: normalizedCategoryId,
          year: normalizedYear,
          auction_id: normalizedAuctionId,
          employee_ids: Array.isArray(rawEmployeeIds) ? rawEmployeeIds : [rawEmployeeIds],
        };

      const backendResponse = await httpClient.post<BackendApiResponse>(BACKEND_API_ENDPOINTS.AUCTION.CREATE_PLAYERS, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction players created successfully'),
        { status: 200 }
      );
    }

    const listPayload = buildListPayload(input);
    const backendPayload = isEncryptionEnabled() && body.payload
      ? { payload: body.payload }
      : listPayload;
    const backendResponse = await httpClient.post<BackendApiResponse>(
      BACKEND_API_ENDPOINTS.AUCTION.LIST_PLAYERS,
      backendPayload,
      { token }
    );
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction players fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to process auction players request');
  }
}
