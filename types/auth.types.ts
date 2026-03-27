/**
 * Shared Types for Authentication System
 */

// ============= User Types =============

export interface Employee {
  emp_number: number;
  emp_firstname: string;
  emp_lastname: string;
  emp_middle_name: string;
  full_name: string;
  employee_id: string;
  emp_work_email: string;
  profile_picture: string;
  city_code: string;
  job_title_code: string;
  provin_code: string;
  joined_date: string;
  emp_mobile: string;
  emp_birthday: string;
  emp_marital_status: string;
  nation_code: string;
  emp_street1: string;
  emp_street2: string;
  coun_code: string;
  emp_zipcode: string;
  emp_gender: number;
  experience?: string;
  epic_next_js_filename?: string;
}


export interface ReportingData {
  empData?: {
    emp_number?: number;
    employee_id?: string;
    emp_firstname?: string;
    emp_middle_name?: string;
    emp_lastname?: string;
    joined_date?: string;
    emp_work_email?: string;
    city_code?: string;
    coun_code?: string;
    job_title_code?: string;
    erep_sup_emp_number?: number;
    erep_sub_emp_number?: number;
    erep_reporting_mode?: number;
    id?: number | string;
    name?: string; // Subunit Name
    job_title?: string;
  };
  status?: string;
  directManager?: any;
  indirectManager?: any;
  directReportCount?: number;
  directManagerStatus?: string;
  indirectManagerStatus?: string;
}

export interface User {
  id: number | string;
  username: string;
  email?: string;
  has_lock_pin?: boolean;
  emp_number?: number;
  status?: number;
  role?: string;
  created_at?: string | null;
  employee?: Employee | null;
  roles?: string[];
  timeline?: any[];
  reporting?: ReportingData;
  // Legacy fields for backward compatibility
  firstName?: string;
  lastName?: string;
  [key: string]: any; // Allow additional properties from backend
}

// ============= Auth Types =============

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginData extends AuthTokens {
  user: User;
}

// ============= API Response Types =============

export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  errors?: Record<string, string[]>;
  statusCode?: number;
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============= Backend Response Types =============

export interface BackendLoginResponse {
  status: string;
  message?: string;
  data?: {
    jwt?: {
      access_token: string;
      refresh_token: string;
    };
    user?: User;
  };
  errors?: Record<string, string[]>;
}

// ============= Form Types =============

export interface LoginFormData {
  username: string;
  password: string;
}

export interface LoginFormState {
  isLoading: boolean;
  error: string | null;
}

// ============= Type Guards =============

export function isSuccessResponse<T>(
  response: ApiResponse<T>
): response is ApiSuccessResponse<T> {
  return response.success === true;
}

export function isErrorResponse(
  response: ApiResponse<any>
): response is ApiErrorResponse {
  return response.success === false;
}

// ============= Utility Types =============

export type AsyncActionResult<T = void> = Promise<ApiResponse<T>>;
