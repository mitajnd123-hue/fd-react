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
  employee_ids?: Array<number | string>;
  employee_id?: number | string | Array<number | string>;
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

const parseBodyInput = (body: AuctionPlayersRequestBody): AuctionPlayersRequestBody | null => {
  if (!isEncryptionEnabled()) return body;
  if (!body?.payload) return null;
  const decrypted = decryptIfEnabled(body.payload);
  if (typeof decrypted === 'string') return null;
  return decrypted as AuctionPlayersRequestBody;
};

const buildListParams = (input: AuctionPlayersRequestBody): URLSearchParams => {
  const params = new URLSearchParams();
  const mode = toTrimmedString(input.mode || 'team').toLowerCase();
  const year = normalizeYearForBackend(toTrimmedString(input.year));
  const team = toTrimmedString(input.team).toUpperCase();
  const categoryId = toOptionalPositiveIntString(input.category_id);
  const playerName = toTrimmedString(input.player_name);
  const auctionId = toTrimmedString(input.auction_id);
  const page = toOptionalPositiveIntString(input.page);
  const pageSize = toOptionalPositiveIntString(input.pageSize);

  if (mode === 'unsold') {
    params.set('mode', 'unsold');
  } else if (mode === 'add') {
    params.set('mode', 'add');
  } else {
    params.set('mode', 'team');
  }

  if (year) params.set('year', year);
  if (team) params.set('team', team);
  if (categoryId) params.set('category_id', categoryId);
  if (playerName) params.set('player_name', playerName);
  if (auctionId) params.set('auction_id', auctionId);
  if (page) params.set('page', page);
  if (pageSize) params.set('pageSize', pageSize);

  return params;
};

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request);
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const body = (await request.json()) as AuctionPlayersRequestBody;
    const input = parseBodyInput(body);
    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const rawEmployeeIds = input.employee_ids ?? input.employee_id;
    const categoryId = String(input.category_id ?? '').trim();
    const hasCreateIntent = rawEmployeeIds !== undefined && (
      !!toTrimmedString(input.team) || !!categoryId
    );

    if (hasCreateIntent) {
      const payload: AuctionPlayersRequestBody | { payload: string } = isEncryptionEnabled() && body.payload
        ? { payload: body.payload }
        : {
            team: toTrimmedString(input.team).toUpperCase(),
            category_id: categoryId,
            year: normalizeYearForBackend(toTrimmedString(input.year)),
            auction_id: toTrimmedString(input.auction_id),
            employee_ids: Array.isArray(rawEmployeeIds) ? rawEmployeeIds : [rawEmployeeIds],
          };

      const backendResponse = await httpClient.post<BackendApiResponse>(BACKEND_API_ENDPOINTS.AUCTION.CREATE_PLAYERS, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction players created successfully'),
        { status: 200 }
      );
    }

    const params = buildListParams(input);
    const backendPayload = isEncryptionEnabled() && body.payload
      ? { payload: body.payload }
      : {
          mode: params.get('mode') || undefined,
          year: params.get('year') || undefined,
          team: params.get('team') || undefined,
          category_id: params.get('category_id') || undefined,
          player_name: params.get('player_name') || undefined,
          auction_id: params.get('auction_id') || undefined,
          page: params.get('page') || undefined,
          pageSize: params.get('pageSize') || undefined,
        };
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
