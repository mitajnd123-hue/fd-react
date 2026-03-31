import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendEmployee {
  emp_number: number;
  full_name: string;
  profile_picture?: string;
  join_date?: string;
  gender?: string;
  emp_gender?: number;
  birthday_on?: string;
  formatted_birthday?: string;
  anniversary_on?: string;
  formatted_anniversary?: string;
  total_years_of_experience?: string;
  emp_firstname?: string;
  emp_lastname?: string;
}

interface BackendApiResponse {
  status: string;
  data: {
    totalActiveEmployees: {
      total_active_employees: string;
      total_male_employees: string;
      total_female_employees: string;
    };
    newJoineesToday: BackendEmployee[];
    recentJoinees: BackendEmployee[];
    todayBirthdays: BackendEmployee[];
    upcomingBirthdays: BackendEmployee[];
    todayAnniversaries: BackendEmployee[];
    upcomingAnniversaries: BackendEmployee[];
    lastStatus: string;
    daySummary: {
      gross_hours: string;
      break_hours: string;
      effective_hours: string;
      remaining_hours: string;
    };
    punchInTime: string | null;
  };
  message?: string;
}

/**
 * GET - Fetch dashboard data
 */
export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    // Call backend /v1/dashboard API with token
    const backendResponse = await httpClient.get<BackendApiResponse>(BACKEND_API_ENDPOINTS.DASHBOARD.HOME, { token });
    const backendData = backendResponse.data;

    // Transform data to match frontend expectations
    const transformedData = {
      totalActiveEmployees: backendData.totalActiveEmployees,
      newJoineesToday: backendData.newJoineesToday?.map((emp: BackendEmployee) => ({
        id: emp.emp_number,
        name: emp.full_name,
        avatar: emp.profile_picture || '',
        profile_picture: emp.profile_picture || '',
        emp_gender: emp.emp_gender,
        position: emp.gender || 'Employee',
        joinDate: emp.join_date || '',
      })) || [],
      todayBirthdays: backendData.todayBirthdays?.map((emp: BackendEmployee) => ({
        id: emp.emp_number,
        name: emp.full_name,
        avatar: emp.profile_picture || '',
        profile_picture: emp.profile_picture || '',
        emp_gender: emp.emp_gender,
        department: emp.gender || 'Department',
      })) || [],
      todayAnniversaries: backendData.todayAnniversaries?.map((emp: BackendEmployee) => ({
        id: emp.emp_number,
        name: emp.full_name,
        avatar: emp.profile_picture || '',
        profile_picture: emp.profile_picture || '',
        emp_gender: emp.emp_gender,
        position: emp.gender || 'Employee',
        yearsCompleted: parseInt(emp.total_years_of_experience?.split(' ')[0] || '0'),
      })) || [],
      recentJoinees: backendData.recentJoinees,
      upcomingBirthdays: backendData.upcomingBirthdays,
      upcomingAnniversaries: backendData.upcomingAnniversaries,
      lastStatus: backendData.lastStatus,
      daySummary: backendData.daySummary, // Include daySummary in the response
      punchInTime: backendData.punchInTime,
    };
    const encryptedDashboard = encryptIfEnabled(transformedData);
    return NextResponse.json(
      successResponse(encryptedDashboard, 'Dashboard data fetched successfully'),
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch dashboard data', 500),
      { status: 500 }
    );
  }
}