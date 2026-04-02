import { NextRequest, NextResponse } from "next/server";
import { httpClient, ApiError } from "@/utils/httpClient";
import {
  successResponse,
  errorResponse,
  parseValidationErrors,
} from "@/utils/apiResponseHelpers";
import { decryptPayload } from "@/utils/decryptPayload";
import { encryptPayload } from "@/utils/encryption";
import { BACKEND_API_ENDPOINTS } from "@/routes/backendApiEndpoints";

export interface LoginRequestBody {
  username: string;
  password: string;
  payload?: string;
}

interface LoginBackendData {
  jwt?: {
    access_token?: string;
    refresh_token?: string;
  };
  user?: unknown;
  can_view_dropdown?: boolean;
}

export interface LoginBackendResponse {
  status: string;
  message?: string;
  // data?: {
  //   jwt?: {
  //     access_token: string;
  //     refresh_token: string;
  //   };
  //   user?: any;
  // };
  data?: LoginBackendData | string;
  errors?: Record<string, string[]>;
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: LoginRequestBody = await request.json();
    const isEncryptionEnabled = process.env.API_ENCRYPTION_KEY === "TRUE";

    let backendPayload: { payload: string } | { username: string; password: string };

    if (isEncryptionEnabled) {
      backendPayload = { payload: body.payload || '' };
    } else {
      backendPayload = {
        username: body.username,
        password: body.password,
      };
    }
    // Validate input
    // if (!body.username || !body.password) {
    //   return NextResponse.json(
    //     errorResponse('Username and password are required', 400),
    //     { status: 400 }
    //   );
    // }

    // Call backend API
    // const data = await httpClient.post<LoginBackendResponse>(
    //   '/v1/auth/login',
    //   {
    //     username: body.username,
    //     password: body.password,
    //   }
    // );

    // const data = await httpClient.post<LoginBackendResponse>(
    //   "/v1/auth/login",
    //   backendPayload,
    // );

    const backendResponse = await httpClient.post<LoginBackendResponse>(
      BACKEND_API_ENDPOINTS.AUTH.LOGIN,
      backendPayload,
    );

    let decryptedResponse: LoginBackendResponse = backendResponse;

    // if (isEncryptionEnabled && data?.data && typeof data.data === "string") {
    //   try {
    //     const decrypted = decryptPayload(data.data);

    //     finalData = {
    //       ...data,
    //       // data: decrypted,
    //     };
    //     console.log("Decrypted data:", finalData);
    //   } catch (err) {
    //     console.error("Decryption failed:", err);

    //     return NextResponse.json(
    //       errorResponse("Invalid encrypted response from backend", 500),
    //       { status: 500 },
    //     );
    //   }
    // }

    if (isEncryptionEnabled && backendResponse?.data && typeof backendResponse.data === "string") {
      try {
        const decrypted = decryptPayload(backendResponse.data) as LoginBackendData;

        decryptedResponse = {
          ...backendResponse,
          data: decrypted,
        };
      } catch (err) {
        console.error("Decryption failed:", err);

        return NextResponse.json(
          errorResponse("Invalid encrypted response from backend", 200),
          { status: 200 },
        );
      }
    }

    const responseData =
      decryptedResponse.data && typeof decryptedResponse.data !== "string"
        ? decryptedResponse.data
        : undefined;

    // ✅ SUCCESS CASE (use decrypted data internally)
    if (
      decryptedResponse.status === "success" &&
      responseData?.jwt?.access_token
    ) {
      const encryptedUser = isEncryptionEnabled
        ? encryptPayload(responseData.user)
        : responseData.user;

      const cleanPayload = {
        accessToken: responseData.jwt.access_token,
        refreshToken: responseData.jwt.refresh_token,
        user: encryptedUser, // only user encrypted
        canViewDropdown:
          responseData.can_view_dropdown === true,
      };

      return NextResponse.json(
        successResponse(cleanPayload, "Login successful"),
      );
    }

    // Check if login was successful
    // if (finalData.status === "success" && finalData.data?.jwt?.access_token) {
    //   return NextResponse.json(
    //     successResponse(
    //       {
    //         accessToken: finalData.data.jwt.access_token,
    //         refreshToken: finalData.data.jwt.refresh_token,
    //         user: finalData.data.user,
    //       },
    //       "Login successful",
    //     ),
    //   );
    // }

    // Handle validation errors
    if (decryptedResponse.errors) {
      const errorMessage =
        parseValidationErrors(decryptedResponse.errors) ||
        decryptedResponse.message ||
        "Login failed";
      return NextResponse.json(
        errorResponse(errorMessage, 200, decryptedResponse.errors),
        {
          status: 200,
        },
      );
    }

    // Handle other errors
    return NextResponse.json(
      errorResponse(decryptedResponse.message || "Invalid credentials", 200),
      { status: 200 },
    );
  } catch (error) {
    // Handle ApiError
    if (error instanceof ApiError) {
      const errorMessage = (error.errors ? parseValidationErrors(error.errors) : null) || error.message;
      return NextResponse.json(
        errorResponse(errorMessage, 200, error.errors),
        { status: 200 },
      );
    }

    // Handle unexpected errors
    console.error("Login error:", error);
    return NextResponse.json(
      errorResponse("An unexpected error occurred", 200),
      { status: 200 },
    );
  }
}
