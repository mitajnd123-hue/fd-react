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

type TeamPlayersRequestBody = {
	payload?: string;
	team?: string;
	year?: string;
	mode?: 'edit' | 'view';
	captain_emp_number?: number | string | null;
	vice_captain_emp_number?: number | string | null;
	mentor_emp_number?: number | string | null;
};

const getToken = (request: NextRequest): string | null => {
	const authHeader = request.headers.get('authorization');
	const bearer = authHeader?.replace('Bearer ', '').trim();
	const cookieToken = request.cookies.get('access_token')?.value;
	return bearer || cookieToken || null;
};

const toTrimmedString = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const toOptionalEmployeeNumber = (value: unknown): number | null => {
	if (value === undefined || value === null || value === '') {
		return null;
	}

	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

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
		return NextResponse.json(
			errorResponse('Method not allowed. Use POST for this endpoint.', 405),
			{ status: 405 }
		);
	} catch (error) {
		return handleApiError(error, 'Method not allowed');
	}
}

export async function POST(request: NextRequest) {
	try {
		const token = getToken(request);

		if (!token) {
			return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
		}

		const body = (await request.json()) as TeamPlayersRequestBody;
		const encryptionEnabled = isEncryptionEnabled();

		type DecryptedBody = {
			team?: string;
			year?: string;
			mode?: 'edit' | 'view';
			captain_emp_number?: number | string | null;
			vice_captain_emp_number?: number | string | null;
			mentor_emp_number?: number | string | null;
		};

		let decryptedBody: DecryptedBody | null = null;
		if (encryptionEnabled && body?.payload) {
			try {
				const decrypted = decryptIfEnabled(body.payload);
				if (typeof decrypted === 'string') {
					return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
				}
				decryptedBody = decrypted as DecryptedBody;
			} catch {
				return NextResponse.json(errorResponse('Invalid encrypted payload', 400), { status: 400 });
			}
		}

		const input = encryptionEnabled ? (decryptedBody || {}) : body;
		const team = toTrimmedString(input.team);
		const year = toTrimmedString(input.year);
		const mode = input.mode; // 'edit' for minimal data, undefined/'view' for full data
		const captainEmpNumber = input.captain_emp_number;
		const isFetchRequest = !!team && (captainEmpNumber === undefined || captainEmpNumber === null || captainEmpNumber === '');

		if (isFetchRequest) {
			const backendParams = new URLSearchParams();
			backendParams.set('team', team);
			if (year) {
				backendParams.set('year', year);
			}
			if (mode) {
				backendParams.set('mode', mode);
			}

			const backendResponse = await httpClient.get<BackendApiResponse>(`${BACKEND_API_ENDPOINTS.ACTIVITY.TEAM_PLAYERS}?${backendParams.toString()}`, { token });

			return NextResponse.json(
				successResponse(encryptIfEnabled(backendResponse.data), 'Team players fetched successfully'),
				{ status: 200 }
			);
		}

		let backendPayload:
			| { payload: string }
			| {
				team: string;
				year?: string;
				captain_emp_number: number;
				vice_captain_emp_number: number | null;
				mentor_emp_number: number | null;
			};

		if (encryptionEnabled) {
			if (!body?.payload) {
				return NextResponse.json(errorResponse('Missing encrypted payload', 400), { status: 400 });
			}

			backendPayload = { payload: body.payload };
		} else {
			if (!team) {
				return NextResponse.json(errorResponse('Team is required', 400), { status: 400 });
			}

			const captain = toOptionalEmployeeNumber(captainEmpNumber);
			if (captain === null) {
				return NextResponse.json(errorResponse('Captain is required', 400), { status: 400 });
			}

			const viceCaptain = toOptionalEmployeeNumber(input.vice_captain_emp_number);
			if (input.vice_captain_emp_number !== undefined && input.vice_captain_emp_number !== null && input.vice_captain_emp_number !== '' && viceCaptain === null) {
				return NextResponse.json(errorResponse('Vice captain must be a valid number', 400), { status: 400 });
			}

			const mentor = toOptionalEmployeeNumber(input.mentor_emp_number);
			if (input.mentor_emp_number !== undefined && input.mentor_emp_number !== null && input.mentor_emp_number !== '' && mentor === null) {
				return NextResponse.json(errorResponse('Mentor must be a valid number', 400), { status: 400 });
			}

			backendPayload = {
				team,
				year: year || undefined,
				captain_emp_number: captain,
				vice_captain_emp_number: viceCaptain,
				mentor_emp_number: mentor,
			};
		}

		const backendResponse = await httpClient.post<BackendApiResponse>(BACKEND_API_ENDPOINTS.ACTIVITY.ACT_YEAR_TEAM_UPDATE, backendPayload, { token });

		return NextResponse.json(
			successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Team leadership updated successfully'),
			{ status: 200 }
		);
	} catch (error) {
		return handleApiError(error, 'Failed to update team leadership');
	}
}
