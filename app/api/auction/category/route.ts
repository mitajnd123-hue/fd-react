import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';
import { BackendApiResponse, toTrimmedString, toOptionalNumber, toNullableNumber, normalizeYearForBackend, parseBodyInput } from '@/utils/commonRouteHelper';

type AuctionCategoryRequestBody = {
  payload?: string;
  category_id?: number | string;
  id?: number | string;
  auction_id?: number | string;
  category_name?: string;
  year?: string;
  page?: number | string;
  pageSize?: number | string;
  min_player?: number | string;
  max_player?: number | string;
  min_bid?: number | string;
  increment?: number | string;
};

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const requestBody = (await request.json()) as AuctionCategoryRequestBody;
    const parsedBody = parseBodyInput(requestBody);
    if (!parsedBody) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const {
      id,
      category_id,
      auction_id,
      category_name,
      year,
      page,
      pageSize,
      min_player,
      max_player,
      min_bid,
      increment,
    } = parsedBody;

    const updateCategoryId = toOptionalNumber(id);
    const lookupCategoryId = toOptionalNumber(id ?? category_id);
    const auctionId = toOptionalNumber(auction_id);
    const categoryName = toTrimmedString(category_name);
    const yearCode = normalizeYearForBackend(toTrimmedString(year));

    let endpoint = '';

    if (updateCategoryId && categoryName) {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.UPDATE_CATEGORY;
      const payload = isEncryptionEnabled() && requestBody.payload
        ? { payload: requestBody.payload }
        : {
          ...parsedBody,
          id: updateCategoryId,
          auction_id: toOptionalNumber(auction_id),
          category_name: categoryName,
          year: yearCode,
          min_player: toNullableNumber(min_player),
          max_player: toNullableNumber(max_player),
          min_bid: toNullableNumber(min_bid),
          increment: toNullableNumber(increment),
        };
      const backendResponse = await httpClient.post<BackendApiResponse>(
        endpoint,
        payload,
        { token, showNotification: false }
      );
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse?.data || {}), backendResponse.message || 'Auction category updated successfully'),
        { status: 200 }
      );
    } else if (auctionId && categoryName && yearCode) {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.CREATE_CATEGORY;
      const payload: AuctionCategoryRequestBody | { payload: string } = isEncryptionEnabled() && requestBody.payload
        ? { payload: requestBody.payload }
        : {
          ...parsedBody,
          auction_id: auctionId,
          category_name: categoryName,
          year: yearCode,
        };
      const backendResponse = await httpClient.post<BackendApiResponse>(endpoint, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction category created successfully'),
        { status: 200 }
      );
    } else if (lookupCategoryId) {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.GET_CATEGORY;
      const payload: AuctionCategoryRequestBody | { payload: string } = isEncryptionEnabled() && requestBody.payload
        ? { payload: requestBody.payload }
        : { category_id: lookupCategoryId };
      const backendResponse = await httpClient.post<BackendApiResponse>(endpoint, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction category fetched successfully'),
        { status: 200 }
      );
    } else {
      endpoint = BACKEND_API_ENDPOINTS.AUCTION.LIST_CATEGORIES;
      const normalizedAuctionId = toOptionalNumber(auction_id);
      const payload: AuctionCategoryRequestBody | { payload: string } = isEncryptionEnabled() && requestBody.payload
        ? { payload: requestBody.payload }
        : {
          year: yearCode,
          page,
          pageSize,
          auction_id: normalizedAuctionId || '',
        };
      const backendResponse = await httpClient.post<BackendApiResponse>(endpoint, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction categories fetched successfully'),
        { status: 200 }
      );
    }
  } catch (error) {
    return handleApiError(error, 'Failed to process auction category request');
  }
}
