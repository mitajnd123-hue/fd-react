import { NextRequest, NextResponse } from "next/server";
import { ApiError, httpClient } from "@/utils/httpClient";
import { errorResponse, successResponse } from "@/utils/apiResponseHelpers";
import { BACKEND_API_ENDPOINTS } from "@/routes/backendApiEndpoints";

const getToken = (request: NextRequest) => {
    const authHeader = request.headers.get("authorization");
    return authHeader?.replace("Bearer ", "") || null;
};

export async function POST(request: NextRequest) {
    try {
        const token = getToken(request) || '';
        // if (!token) {
        //     return NextResponse.json(errorResponse("Authentication required", 401), { status: 401 });
        // }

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
            { token, showNotification: false }
        );
        return NextResponse.json(
            successResponse(backendResponse.data, "Employee details fetched successfully"),
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof ApiError) {
            return NextResponse.json(errorResponse(error.message, error.statusCode), {
                status: error.statusCode || 500,
            });
        }

        return NextResponse.json(errorResponse("Failed to fetch employee details", 500), {
            status: 500,
        });
    }
}
