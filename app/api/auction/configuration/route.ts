import { NextRequest, NextResponse } from 'next/server';

import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';
import { BackendApiResponse, toTrimmedString, toNullableNumber, toNullableInt, toOptionalPositiveIntString, normalizeYearForBackend, parseBodyInput } from '@/utils/commonRouteHelper';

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

const buildListPayload = (input: AuctionConfigurationRequestBody) => {
  const id = toOptionalPositiveIntString(input.id);
  const page = toOptionalPositiveIntString(input.page);
  const pageSize = toOptionalPositiveIntString(input.pageSize);

  return {
    id: id,
    page: page,
    pageSize: pageSize,
  };
};

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const requestBody = (await request.json()) as AuctionConfigurationRequestBody;
    const parsedBody = parseBodyInput(requestBody);

    if (!parsedBody) {
      return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
    }

    const {
      id,
      page,
      pageSize,
      name,
      year,
      point_per_team,
      min_bid,
      bid_increase_by,
      max_player_per_team,
      min_player_per_team,
      min_female_player_per_team,
      min_male_player_per_team,
      status,
      current_status,
    } = parsedBody;

    if (name != null) {
      const payload = isEncryptionEnabled() && requestBody.payload
        ? { payload: requestBody.payload }
        : {
          id: Number(id),
          name: toTrimmedString(name),
          year: normalizeYearForBackend(toTrimmedString(year)),
          point_per_team: toNullableNumber(point_per_team),
          min_bid: toNullableNumber(min_bid),
          bid_increase_by: toNullableNumber(bid_increase_by),
          max_player_per_team: toNullableInt(max_player_per_team),
          min_player_per_team: toNullableInt(min_player_per_team),
          min_female_player_per_team: toNullableInt(min_female_player_per_team),
          min_male_player_per_team: toNullableInt(min_male_player_per_team),
          status: toTrimmedString(status),
          current_status: toTrimmedString(current_status),
        };
      const backendResponse = await httpClient.post<BackendApiResponse>(BACKEND_API_ENDPOINTS.AUCTION.UPDATE_AUCTION, payload, { token });
      return NextResponse.json(
        successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction configuration updated successfully'),
        { status: 200 }
      );
    }

    const listPayload = buildListPayload({ id, page, pageSize });
    const isSingle = !!listPayload.id;

    const backendPayload = isEncryptionEnabled() && requestBody.payload
      ? { payload: requestBody.payload }
      : listPayload;

    const endpoint = isSingle
      ? BACKEND_API_ENDPOINTS.AUCTION.GET_AUCTION
      : BACKEND_API_ENDPOINTS.AUCTION.LIST_AUCTIONS;

    const backendResponse = await httpClient.post<BackendApiResponse>(endpoint, backendPayload, { token });
    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Auction configuration fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to process auction configuration request');
  }
}
