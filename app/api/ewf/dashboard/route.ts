import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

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
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const backendResponse = await httpClient.get<BackendEwfDashboardResponse>(BACKEND_API_ENDPOINTS.EWF.DASHBOARD, { token: token || '' });
    const payload = backendResponse.data;

    return NextResponse.json(
      successResponse(encryptIfEnabled(payload), 'EWF dashboard data fetched successfully'),
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch EWF dashboard data');
  }
}
