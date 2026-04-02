import { NextRequest, NextResponse } from "next/server";
import { httpClient } from "@/utils/httpClient";
import { errorResponse, successResponse } from "@/utils/apiResponseHelpers";
import { encryptIfEnabled, isEncryptionEnabled } from "@/utils/enAndDecUtils";
import { BACKEND_API_ENDPOINTS } from "@/routes/backendApiEndpoints";
import { handleApiError, validateAuth } from "@/utils/apiRouteUtils";

export async function POST(request: NextRequest) {
    try {
        const { token, errorResponse: authError } = validateAuth(request);
        if (authError) return authError;

        const body = await request.json().catch(() => ({}));
        const encryptionEnabled = isEncryptionEnabled();
        let backendPayload: Record<string, unknown>;

        if (encryptionEnabled) {
            if (!body?.payload) {
                return NextResponse.json(errorResponse("Missing encrypted payload", 400), { status: 400 });
            }
            backendPayload = { payload: body.payload };
        } else {
            const empId = String(body?.empId ?? "").trim();
            const rawMonth = String(body?.month ?? body?.selectedMonth ?? "").trim();
            const selectedMonth = /^\d{4}-\d{2}-\d{2}$/.test(rawMonth) ? rawMonth.slice(0, 7) : rawMonth;
            if (!empId) {
                return NextResponse.json(errorResponse("Employee ID is required", 400), { status: 400 });
            }
            backendPayload = {
                employee_id: empId,
                ...(selectedMonth ? { month: selectedMonth } : {}),
            };
        }

        // Call backend API with commonly accepted employee ID keys.
        const backendResponse = await httpClient.post<any>(
            BACKEND_API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEE_DETAIL,
            backendPayload,
            { token, showNotification: false }
        );
        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), "Employee details fetched successfully"),
            { status: 200 }
        );
    } catch (error) {
        return handleApiError(error, "Failed to fetch employee details");
    }
}
