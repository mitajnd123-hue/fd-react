import { NextRequest, NextResponse } from 'next/server';
import { httpClient } from '@/utils/httpClient';
import { successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface BackendEmployee {
    emp_number: number;
    eexp_seqno: string;
    eexp_employer: string;
    eexp_jobtit: string;
    eexp_from_date: string;
    eexp_to_date: string;
    eexp_comments: string;
}

interface BackendApiResponse {
    status: string;
    data: {
        total_count: number;
        data: BackendEmployee[];
    } | BackendEmployee[]; // Handle both direct array and wrapped object
    message?: string;
}

export async function GET(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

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
        const backendResponse = await httpClient.get<BackendApiResponse>(
            `${BACKEND_API_ENDPOINTS.USER.EXPERIENCE_LIST}?${backendParams.toString()}`,
            { token: token || '' });
        const resultData = backendResponse.data;

        // Extract employee data based on response structure
        const experience = Array.isArray(resultData) ? resultData : (resultData.data || []);
        const totalCount = Array.isArray(resultData) ? resultData.length : (resultData.total_count || 0);

        // Transform data to match frontend expectations (EmployeeAgTableUser)
        const transformedData = experience.map((exp: BackendEmployee) => ({
            id: exp.emp_number,
            eexp_seqno: exp.eexp_seqno,
            eexp_employer: exp.eexp_employer || '',
            eexp_jobtit: exp.eexp_jobtit || '',
            eexp_from_date: exp.eexp_from_date || '',
            eexp_to_date: exp.eexp_to_date || '',
            eexp_comments: exp.eexp_comments || '',
        }));

        const payload = {
            employees: transformedData,
            totalCount: totalCount,
        };

        return NextResponse.json(
            successResponse(
                encryptIfEnabled(payload), // ✅ encrypt entire object
                "Employee list fetched successfully",
            ),
            { status: 200 },
        );

    } catch (error) {
        return handleApiError(error, 'Failed to fetch employee list');
    }
}