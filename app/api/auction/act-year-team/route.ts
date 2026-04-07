import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';
import { toTrimmedString } from '@/utils/commonRouteHelper';

interface BackendApiResponse {
	status: string;
	data: any;
	message?: string;
}

type ActYearTeamRequestBody = {
	payload?: string;
	id?: number | string;
	year?: string;
};

export async function POST(request: NextRequest) {
	try {
		const { token, errorResponse: authError } = validateAuth(request);
		if (authError) return authError;
		const body = (await request.json()) as ActYearTeamRequestBody;

		const encryptionEnabled = isEncryptionEnabled();
		let year = toTrimmedString(body?.year);

		if (encryptionEnabled) {
			if (!body?.payload) {
				return NextResponse.json(errorResponse('Missing encrypted payload', 400), { status: 400 });
			}

			try {
				const decrypted = decryptIfEnabled(body.payload);
				if (typeof decrypted === 'string') {
					return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
				}

				year = toTrimmedString((decrypted as { year?: string })?.year);
			} catch {
				return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
			}
		}

		const backendPayload = encryptionEnabled
			? { payload: body.payload as string }
			: (year ? { year } : {});

		const backendResponse = await httpClient.post<BackendApiResponse>(
			BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM,
			backendPayload,
			{ token }
		);

		return NextResponse.json(
			successResponse(encryptIfEnabled(backendResponse.data), 'Activity year team fetched successfully'),
			{ status: 200 }
		);
	} catch (error) {
		return handleApiError(error, 'Failed to fetch activity year team');
	}
}

export async function DELETE(request: NextRequest) {
	try {
		const { token, errorResponse: authError } = validateAuth(request);
		if (authError) return authError;
		const body = (await request.json()) as ActYearTeamRequestBody;
		const encryptionEnabled = isEncryptionEnabled();

		if (encryptionEnabled && !body?.payload) {
			return NextResponse.json(errorResponse('Missing encrypted payload', 400), { status: 400 });
		}

		const backendPayload = encryptionEnabled
			? { payload: body.payload as string }
			: { id: Number(body.id) };

		const backendResponse = await httpClient.post<BackendApiResponse>(BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM_DELETE, backendPayload, { token });

		return NextResponse.json(
			successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Team deleted successfully'),
			{ status: 200 }
		);
	} catch (error) {
		return handleApiError(error, 'Failed to delete activity year team');
	}
}