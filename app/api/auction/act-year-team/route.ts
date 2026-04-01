import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendApiResponse {
	status: string;
	data: unknown;
	message?: string;
}

type ActYearTeamRequestBody = {
	payload?: string;
	id?: number | string;
	year?: string;
};

const getToken = (request: NextRequest): string | null => {
	const authHeader = request.headers.get('authorization');
	const bearer = authHeader?.replace('Bearer ', '').trim();
	const cookieToken = request.cookies.get('access_token')?.value;
	return bearer || cookieToken || null;
};

const toTrimmedString = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const handleApiError = (error: unknown, fallbackMessage: string) => {
	if (error instanceof ApiError) {
		return NextResponse.json(
			errorResponse(error.message, error.statusCode, error.errors),
			{ status: error.statusCode || 500 }
		);
	}

	return NextResponse.json(errorResponse(fallbackMessage, 500), { status: 500 });
};

export async function GET(request: NextRequest) {
	try {
		const token = getToken(request) || '';

		// if (!token) {
		// 	return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
		// }

		const backendResponse = await httpClient.get<BackendApiResponse>(BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM, { token });

		return NextResponse.json(
			successResponse(encryptIfEnabled(backendResponse.data), 'Activity year team fetched successfully'),
			{ status: 200 }
		);
	} catch (error) {
		return handleApiError(error, 'Failed to fetch activity year team');
	}
}

export async function POST(request: NextRequest) {
	try {
		const token = getToken(request) || '';

		// if (!token) {
		// 	return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
		// }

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

				year = toTrimmedString((decrypted as { year?: unknown })?.year);
			} catch {
				return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
			}
		}

		const backendParams = new URLSearchParams();
		if (year) {
			backendParams.set('year', year);
		}

		const endpoint = backendParams.toString()
			? `${BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM}?${backendParams.toString()}`
			: BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM;

		const backendResponse = await httpClient.get<BackendApiResponse>(endpoint, { token });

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
		const token = getToken(request) || '';

		// if (!token) {
		// 	return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
		// }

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