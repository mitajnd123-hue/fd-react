import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendEwfDashboardResponse {
  status: string;
  data: {
    activeMembers: number;
    employeeContribution: number;
    employerContribution: number;
    loanOutstanding: number;
    fundValue: number;
    fundProfit: number;
    profitPercentage: number;
    balance: number;
    monthlyTrend: Array<{
      month: string;
      credit: number;
      debit: number;
    }>;
  };
  message?: string;
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';

    // if (!token) {
    //   return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    // }

    const backendResponse = await httpClient.get<BackendEwfDashboardResponse>(BACKEND_API_ENDPOINTS.EWF.DASHBOARD, { token });
    const payload = backendResponse.data;

    return NextResponse.json(
      successResponse(encryptIfEnabled(payload), 'EWF dashboard data fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 },
      );
    }

    return NextResponse.json(errorResponse('Failed to fetch EWF dashboard data', 500), { status: 500 });
  }
}
