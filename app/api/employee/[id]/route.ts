import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';

interface BackendEmployee {
  emp_number?: number;
  employee_id?: string;
  emp_firstname?: string;
  emp_middle_name?: string;
  emp_lastname?: string;
  emp_gender?: number | string;
  emp_marital_status?: string | null;
  emp_nick_name?: string | null;
  joined_date?: string;
  last_appraisal_date?: string | null;
  next_appraisal_date?: string | null;
  emp_work_email?: string;
  emp_mobile?: string;
  emp_work_telephone?: string | null;
  emp_birthday?: string;
  emp_street1?: string | null;
  emp_street2?: string | null;
  city_code?: string | null;
  emp_zipcode?: string | null;
  emp_reportto?: string;
  eeo_cat_code?: string | number | null;
  job_title_code?: string | number | null;
  work_station?: string | number | null;
  coun_code?: string | null;
  nation_code?: string | number | null;
  provin_code?: string | null;
  termination_id?: number | null;
  status?: string;
  status_normalized?: string;
  [key: string]: unknown;
}

interface BackendApiResponse {
  status?: string;
  success?: boolean;
  message?: string;
  data?: unknown;
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  middleName: string;
  nickName: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  lastAppraisalDate: string;
  nextAppraisalDate: string;
  gender: string;
  dob: string;
  maritalStatus: string;
  eeoCategoryCode: string;
  reportsTo: string;
  status: string;
  jobTitle?: string;
  jobCategory?: string;
  workStation?: string;
  streetAddress1: string;
  streetAddress2: string;
  city: string;
  zipCode: string;
  workTelephone: string;
  country?: string;
  nationality?: string;
  state?: string;
}

const getAuthToken = (request: NextRequest) => {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  return authHeader?.replace('Bearer ', '') || null;
};

const unwrapBackendData = (response: unknown): unknown => {
  if (response && typeof response === 'object' && 'data' in (response as Record<string, unknown>)) {
    return (response as Record<string, unknown>).data;
  }
  return response;
};

const extractScalar = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const candidate =
      record.id ??
      record.code ??
      record.value ??
      record.key ??
      record.name ??
      record.title ??
      record.label ??
      '';
    return extractScalar(candidate);
  }
  return '';
};

const mapBackendEmployeeToFrontend = (employee: BackendEmployee, fallbackId?: string): Employee => {
  const resolvedId = Number(employee.emp_number ?? fallbackId ?? 0);

  const jobCategoryValue = extractScalar(
    employee.eeo_cat_code ?? employee.job_category_code ?? employee.job_category ?? employee.jobCategory
  );

  return {
    id: Number.isFinite(resolvedId) ? resolvedId : 0,
    employeeCode: String(employee.employee_id || ''),
    firstName: String(employee.emp_firstname || ''),
    lastName: String(employee.emp_lastname || ''),
    middleName: String(employee.emp_middle_name || ''),
    nickName: employee.emp_nick_name === null || employee.emp_nick_name === undefined ? '' : String(employee.emp_nick_name),
    fullName: [employee.emp_firstname, employee.emp_middle_name, employee.emp_lastname]
      .filter(Boolean)
      .join(' '),
    email: String(employee.emp_work_email || ''),
    phone: String(employee.emp_mobile || ''),
    department: '',
    designation: '',
    joiningDate: String(employee.joined_date || ''),
    lastAppraisalDate: employee.last_appraisal_date === null || employee.last_appraisal_date === undefined ? '' : String(employee.last_appraisal_date),
    nextAppraisalDate: employee.next_appraisal_date === null || employee.next_appraisal_date === undefined ? '' : String(employee.next_appraisal_date),
    gender: employee.emp_gender == 1 ? 'Male' : employee.emp_gender == 2 ? 'Female' : 'Others',
    dob: String(employee.emp_birthday || ''),
    maritalStatus: String(employee.emp_marital_status || ''),
    eeoCategoryCode: jobCategoryValue,
    reportsTo: String(employee.emp_reportto || ''),
    status: String(employee.status_normalized || employee.status || (employee.termination_id ? 'inactive' : 'active')),
    jobTitle: extractScalar(employee.job_title_code ?? employee.job_title ?? employee.jobTitle),
    jobCategory: jobCategoryValue,
    workStation: extractScalar(employee.work_station ?? employee.workstation),
    streetAddress1: employee.emp_street1 === null || employee.emp_street1 === undefined ? '' : String(employee.emp_street1),
    streetAddress2: employee.emp_street2 === null || employee.emp_street2 === undefined ? '' : String(employee.emp_street2),
    city: extractScalar(employee.city_code ?? employee.city),
    zipCode: employee.emp_zipcode === null || employee.emp_zipcode === undefined ? '' : String(employee.emp_zipcode),
    workTelephone: employee.emp_work_telephone === null || employee.emp_work_telephone === undefined ? '' : String(employee.emp_work_telephone),
    country: extractScalar(employee.coun_code ?? employee.country),
    nationality: extractScalar(employee.nation_code ?? employee.nationality),
    state: extractScalar(employee.provin_code ?? employee.state ?? employee.province),
  };
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const token = getAuthToken(request);

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication token is required', 401),
        { status: 401 }
      );
    }

    const backendResponse = await httpClient.get<BackendApiResponse>(
      `${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${encodeURIComponent(id)}`,
      { token, showNotification: false }
    );

    const detailData = unwrapBackendData(backendResponse);
    const backendEmployee = (Array.isArray(detailData) ? detailData[0] : detailData) as BackendEmployee | undefined;

    if (!backendEmployee || typeof backendEmployee !== 'object') {
      return NextResponse.json(
        errorResponse('Employee not found', 404),
        { status: 404 }
      );
    }

    const employee = mapBackendEmployeeToFrontend(backendEmployee, id);

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(employee),
        backendResponse.message || 'Employee fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode || 500, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      errorResponse(errorMessage, 500),
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const token = getAuthToken(request);

    if (!token) {
      return NextResponse.json(
        errorResponse('Authentication token is required', 401),
        { status: 401 }
      );
    }

    const body = await request.json();

    const backendPayload = body;

    const backendResponse = await httpClient.post<BackendApiResponse>(
      `${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${encodeURIComponent(id)}`,
      backendPayload,
      { token, showNotification: false }
    );

    const updatedData = unwrapBackendData(backendResponse);
    const updatedEmployee = (Array.isArray(updatedData) ? updatedData[0] : updatedData) as BackendEmployee | undefined;

    if (!updatedEmployee || typeof updatedEmployee !== 'object') {
      return NextResponse.json(
        errorResponse('Employee updated but response payload was empty', 500),
        { status: 500 }
      );
    }

    const employee = mapBackendEmployeeToFrontend(updatedEmployee, id);

    return NextResponse.json(
      successResponse(
        encryptIfEnabled(employee),
        backendResponse.message || 'Employee updated successfully'
      ),
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode || 500, error.errors),
        { status: error.statusCode || 500 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      errorResponse(errorMessage, 500),
      { status: 500 }
    );
  }
}

