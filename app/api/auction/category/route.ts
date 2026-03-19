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

type AuctionCategoryRequestBody = {
  payload?: string;
  category_id?: number | string;
  id?: number | string;
  auction_id?: number | string;
  category_name?: string;
  year?: string;
  auctionId?: number | string;
  page?: number | string;
  pageSize?: number | string;
  min_player?: number | string | null;
  max_player?: number | string | null;
  min_bid?: number | string | null;
  increment?: number | string | null;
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

const toOptionalNumberString = (value: unknown): string => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return '';
  return String(parsed);
};

const toOptionalNumber = (value: unknown): number | null => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
};

const toNullableNumber = (value: unknown): number | null => {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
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

const parseBodyInput = (body: AuctionCategoryRequestBody): AuctionCategoryRequestBody | null => {
  if (!isEncryptionEnabled()) return body;
  if (!body?.payload) return null;
  const decrypted = decryptIfEnabled(body.payload);
  if (typeof decrypted === 'string') return null;
  return decrypted as AuctionCategoryRequestBody;
};

export async function GET(request: NextRequest) {
  try {
    const token = getToken(request);
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }
    const { search } = new URL(request.url);
    const params = new URLSearchParams(search);
    const categoryId = toOptionalNumberString(params.get('id')?.trim() || params.get('category_id')?.trim() || '');
    const year = normalizeYearForBackend(params.get('year')?.trim() || '');
    const auctionId = toOptionalNumberString(params.get('auction_id')?.trim() || params.get('auctionId')?.trim() || '');
    if (categoryId) params.set('category_id', categoryId);
    if (year) params.set('year', year);
    if (auctionId) params.set('auction_id', auctionId);
    const endpoint = categoryId ? BACKEND_API_ENDPOINTS.AUCTION.GET_CATEGORY : BACKEND_API_ENDPOINTS.AUCTION.LIST_CATEGORIES;
    const backendResponse = await httpClient.get<BackendApiResponse>(
      params.toString() ? `${endpoint}?${params.toString()}` : endpoint,
      { token }
    );
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction categories fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch auction categories');
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request);
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }
    const body = (await request.json()) as AuctionCategoryRequestBody;
    const input = parseBodyInput(body);
    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const categoryId = toOptionalNumber(input.id ?? input.category_id);
    const auctionId = toOptionalNumber(input.auction_id ?? input.auctionId);
    const categoryName = toTrimmedString(input.category_name);
    const yearCode = normalizeYearForBackend(toTrimmedString(input.year));

    let endpoint = '';

    if (auctionId && categoryName && yearCode) {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.CREATE_CATEGORY;
      const payload: AuctionCategoryRequestBody | { payload: string } = isEncryptionEnabled() && body.payload
        ? { payload: body.payload }
        : {
            ...input,
            auction_id: auctionId,
            category_name: categoryName,
            year: yearCode,
          };
      const backendResponse = await httpClient.post<BackendApiResponse>(endpoint, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction category created successfully'),
        { status: 200 }
      );
    } else if (categoryId) {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.GET_CATEGORY;
      const params = new URLSearchParams();
      params.set('category_id', String(categoryId));
      const backendResponse = await httpClient.get<BackendApiResponse>(`${endpoint}?${params.toString()}`, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction category fetched successfully'),
        { status: 200 }
      );
    } else {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.LIST_CATEGORIES;
      const params = new URLSearchParams();
      if (yearCode) params.set('year', yearCode);
      if (input.page !== undefined && input.page !== null && String(input.page).trim() !== '') {
        params.set('page', String(input.page));
      }
      if (input.pageSize !== undefined && input.pageSize !== null && String(input.pageSize).trim() !== '') {
        params.set('pageSize', String(input.pageSize));
      }
      const normalizedAuctionId = toOptionalNumber(input.auction_id ?? input.auctionId);
      if (normalizedAuctionId) params.set('auction_id', String(normalizedAuctionId));
      const backendResponse = await httpClient.get<BackendApiResponse>(
        params.toString() ? `${endpoint}?${params.toString()}` : endpoint,
        { token }
      );
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction categories fetched successfully'),
        { status: 200 }
      );
    }
  } catch (error) {
    return handleApiError(error, 'Failed to process auction category request');
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = getToken(request);
    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }
    const body = (await request.json()) as AuctionCategoryRequestBody;
    const input = parseBodyInput(body);
    if (!input) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }
    const endpoint = BACKEND_API_ENDPOINTS.AUCTION.UPDATE_CATEGORY;
    const payload = isEncryptionEnabled() && body.payload
      ? { payload: body.payload }
      : {
          ...input,
          id: toOptionalNumber(input.id),
          auction_id: toOptionalNumber(input.auction_id ?? input.auctionId),
          category_name: toTrimmedString(input.category_name),
          year: normalizeYearForBackend(toTrimmedString(input.year)),
          min_player: toNullableNumber(input.min_player),
          max_player: toNullableNumber(input.max_player),
          min_bid: toNullableNumber(input.min_bid),
          increment: toNullableNumber(input.increment),
        };
    const backendResponse = await httpClient.put<BackendApiResponse>(
      endpoint,
      payload,
      { token, showNotification: false }
    );
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse?.data || {}), backendResponse.message || 'Auction category updated successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to update auction category');
  }
}
