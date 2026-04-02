import { NextRequest, NextResponse } from "next/server";
import { httpClient } from "@/utils/httpClient";
import { errorResponse, successResponse } from "@/utils/apiResponseHelpers";
import { BACKEND_API_ENDPOINTS } from "@/routes/backendApiEndpoints";
import { handleApiError, validateAuth } from "@/utils/apiRouteUtils";

export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json().catch(() => ({}));
        const empId = String(body?.empId ?? "").trim();
        const rawMonth = String(body?.month ?? body?.selectedMonth ?? "").trim();
        const selectedMonth = /^\d{4}-\d{2}-\d{2}$/.test(rawMonth) ? rawMonth.slice(0, 7) : rawMonth;

        if (!empId) {
            return NextResponse.json(errorResponse("Employee ID is required", 400), { status: 400 });
        }

        // Call backend API with commonly accepted employee ID keys.
        const backendResponse = await httpClient.post<any>(
            BACKEND_API_ENDPOINTS.ATTENDANCE_ORG.ATTENDANCE_ORG_EMP_DETAIL,
            {
                employee_id: empId,
                ...(selectedMonth ? { month: selectedMonth } : {}),
            },
            { token: token || '', showNotification: false }
        );
        return NextResponse.json(
            successResponse(backendResponse.data, "Employee details fetched successfully"),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, "Failed to fetch employee details");
    }
}
