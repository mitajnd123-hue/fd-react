import { NextRequest, NextResponse } from "next/server";
import { ApiError, httpClient } from "@/utils/httpClient";
import { errorResponse, successResponse } from "@/utils/apiResponseHelpers";
import { encryptIfEnabled } from "@/utils/enAndDecUtils";
import { BACKEND_API_ENDPOINTS } from "@/routes/backendApiEndpoints";

const getToken = (request: NextRequest) => {
    const authHeader = request.headers.get("authorization");
    return authHeader?.replace("Bearer ", "") || null;
};

export async function GET(request: NextRequest) {
    try {
        const token = getToken(request);
        if (!token) {
            return NextResponse.json(errorResponse("Authentication required", 401), { status: 401 });
        }

        const backendResponse = await httpClient.get<any>(BACKEND_API_ENDPOINTS.ATTENDANCE_ORG.EMPLOYEES, {
            token,
        });

        return NextResponse.json(
            successResponse(encryptIfEnabled(backendResponse.data), "Organization employees fetched successfully"),
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof ApiError) {
            return NextResponse.json(errorResponse(error.message, error.statusCode), {
                status: error.statusCode || 500,
            });
        }
        return NextResponse.json(errorResponse("Failed to fetch organization employees", 500), {
            status: 500,
        });
    }
}