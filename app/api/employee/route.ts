import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendEmployee {
  emp_number: number;
  employee_id: string;
  emp_firstname: string;
  emp_lastname: string;
  emp_middle_name: string;
  emp_gender: number | string;
  joined_date: string;
  emp_work_email: string;
  emp_mobile: string;
  emp_birthday: string;
  emp_reportto: string;
}

interface BackendApiResponse {
  status: string;
  data: {
    total_count: number;
    data: BackendEmployee[];
  } | BackendEmployee[]; // Handle both direct array and wrapped object
  message?: string;
}

/**
 * GET - Fetch employee list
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

    // Extract query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = searchParams.get('page') || '1';
    const pageSize = searchParams.get('pageSize') || '10';
    const sortField = searchParams.get('sortField') || '';
    const sortOrder = searchParams.get('sortOrder') || '';

    // Filters
    const fullName = searchParams.get('fullName') || '';
    const workEmail = searchParams.get('work_email') || '';
    const employeeId = searchParams.get('employee_id') || '';

    // Build backend URL with all params
    const backendParams = new URLSearchParams({ page, pageSize });
    if (sortField) backendParams.append('sortField', sortField);
    if (sortOrder) backendParams.append('sortOrder', sortOrder);
    if (fullName) backendParams.append('fullName', fullName);
    if (workEmail) backendParams.append('work_email', workEmail);
    if (employeeId) backendParams.append('employee_id', employeeId);

    // Call backend /v1/employee API with token and params
    const backendResponse = await httpClient.get<BackendApiResponse>(`${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}?${backendParams.toString()}`, { token });
    const resultData = backendResponse.data;

    // Extract employee data based on response structure
    const employees = Array.isArray(resultData) ? resultData : (resultData.data || []);
    const totalCount = Array.isArray(resultData) ? resultData.length : (resultData.total_count || 0);

    // Transform data to match frontend expectations (EmployeeAgTableUser)
    const transformedData = employees.map((emp: BackendEmployee) => ({
      id: emp.emp_number,
      employee_id: emp.employee_id || '',
      fullName: [emp.emp_firstname, emp.emp_middle_name, emp.emp_lastname].filter(Boolean).join(' '),
      firstname: emp.emp_firstname || '',
      lastname: emp.emp_lastname || '',
      middlename: emp.emp_middle_name || '',
      gender: emp.emp_gender == 1 ? 'Male' : emp.emp_gender == 2 ? 'Female' : 'Others',
      join_date: emp.joined_date || '',
      work_email: emp.emp_work_email || '',
      phone: emp.emp_mobile || '',
      dob: emp.emp_birthday || '',
      reports_to: emp.emp_reportto || '',
      email: emp.emp_work_email || '', // For backward compatibility if needed
    }));
    const payload = {
      employees: transformedData,
      totalCount: totalCount,
    };

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(payload),
        "Employee list fetched successfully",
      ),
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to fetch employee list', 500),
      { status: 500 }
    );
  }
}

/**
 * POST - Create employee
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication required', 401),
        { status: 401 }
      );
    }

    const body = await request.json();

    const backendPayload = body;

    const backendResponse = await httpClient.post<BackendApiResponse>(
      BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE,
      backendPayload,
      { token, showNotification: false }
    );

    return NextResponse.json(
      successResponse(encryptIfEnabled(backendResponse.data), backendResponse.message || 'Employee created successfully'),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      errorResponse('Failed to create employee', 500),
      { status: 500 }
    );
  }
}
