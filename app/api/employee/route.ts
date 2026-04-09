import { NextRequest, NextResponse } from 'next/server';
import { ApiError, httpClient } from '@/utils/httpClient';
import { errorResponse, successResponse } from '@/utils/apiResponseHelpers';
import { encryptIfEnabled, decryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import { handleApiError, validateAuth } from '@/utils/apiRouteUtils';

interface BackendEmployee {
  emp_number?: number;
  employee_id?: string;
  emp_firstname?: string;
  emp_lastname?: string;
  emp_middle_name?: string;
  emp_nick_name?: string | null;
  emp_gender?: number | string;
  emp_marital_status?: string | null;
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
  city?: any;
  emp_zipcode?: string | null;
  emp_reportto?: string;
  eeo_cat_code?: string | number | null;
  job_title_code?: string | number | null;
  job_title?: any;
  jobTitle?: any;
  job_category_code?: any;
  job_category?: any;
  jobCategory?: any;
  work_station?: string | number | null;
  workstation?: any;
  coun_code?: string | null;
  country?: any;
  nation_code?: string | number | null;
  nationality?: any;
  provin_code?: string | null;
  state?: any;
  province?: any;
  termination_id?: number | null;
  status?: string;
  status_normalized?: string;
  [key: string]: any;
}

interface BackendApiResponse {
  status?: string;
  success?: boolean;
  message?: string;
  data?: any;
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

// ── Helpers ───────────────────────────────────────────────────────────────────

const unwrap = (res: any): any =>
  res && typeof res === 'object' && 'data' in res ? res.data : res;

/** Resolve a possibly-nested object down to its scalar string value. */
const extractScalar = (value: any): string => {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  const key = ['id', 'code', 'value', 'key', 'name', 'title', 'label'].find(k => value[k] != null);
  return key ? extractScalar(value[key]) : '';
};

/** Return the first non-null value from an employee for the given keys. */
const firstOf = (emp: BackendEmployee, ...keys: string[]): any =>
  keys.reduce<any>((v, k) => v ?? emp[k], undefined);

const resolveGender = (g: any) => (g == 1 ? 'Male' : g == 2 ? 'Female' : 'Others');

const mapEmployee = (emp: BackendEmployee, fallbackId?: string): Employee => {
  const jobCategoryValue = extractScalar(
    firstOf(emp, 'eeo_cat_code', 'job_category_code', 'job_category', 'jobCategory')
  );
  return {
    id: Number(emp.emp_number ?? fallbackId ?? 0),
    employeeCode: emp.employee_id || '',
    firstName: emp.emp_firstname || '',
    lastName: emp.emp_lastname || '',
    middleName: emp.emp_middle_name || '',
    nickName: emp.emp_nick_name ?? '',
    fullName: [emp.emp_firstname, emp.emp_middle_name, emp.emp_lastname].filter(Boolean).join(' '),
    email: emp.emp_work_email || '',
    phone: emp.emp_mobile || '',
    department: '',
    designation: '',
    joiningDate: emp.joined_date || '',
    lastAppraisalDate: emp.last_appraisal_date ?? '',
    nextAppraisalDate: emp.next_appraisal_date ?? '',
    gender: resolveGender(emp.emp_gender),
    dob: emp.emp_birthday || '',
    maritalStatus: emp.emp_marital_status || '',
    eeoCategoryCode: jobCategoryValue,
    reportsTo: emp.emp_reportto || '',
    status: emp.status_normalized || emp.status || (emp.termination_id ? 'inactive' : 'active'),
    jobTitle: firstOf(emp, 'job_title_code', 'job_title', 'jobTitle'),
    jobCategory: jobCategoryValue,
    workStation: firstOf(emp, 'work_station', 'workstation'),
    streetAddress1: emp.emp_street1 ?? '',
    streetAddress2: emp.emp_street2 ?? '',
    city: emp.city_code ?? emp.city,
    zipCode: emp.emp_zipcode ?? '',
    workTelephone: emp.emp_work_telephone ?? '',
    country: emp.coun_code ?? emp.country,
    nationality: emp.nation_code ?? emp.nationality,
    state: emp.provin_code ?? emp.state ?? emp.province,
  };
};

/** Fetch a single employee from backend and map to frontend shape. */
const fetchEmployeeDetail = async (id: string, token: string) => {
  const res = await httpClient.get<BackendApiResponse>(
    `${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${encodeURIComponent(id)}`,
    { token, showNotification: false }
  );
  const raw = unwrap(res);
  const emp = (Array.isArray(raw) ? raw[0] : raw) as BackendEmployee | undefined;
  return { emp, message: res?.message };
};

// ── GET — employee list ───────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const sp = request.nextUrl.searchParams;
    const backendParams = new URLSearchParams({
      page:     sp.get('page')     || '1',
      pageSize: sp.get('pageSize') || '10',
    });
    ['sortField', 'sortOrder', 'fullName', 'work_email', 'employee_id'].forEach(k => {
      const v = sp.get(k);
      if (v) backendParams.append(k, v);
    });

    const res = await httpClient.get<BackendApiResponse>(
      `${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}?${backendParams}`,
      { token: token || '' }
    );
    const resultData = res.data;
    const employees  = Array.isArray(resultData) ? resultData : (resultData?.data || []);
    const totalCount = Array.isArray(resultData) ? resultData.length : (resultData?.total_count || 0);

    return NextResponse.json(
      successResponse(
        encryptIfEnabled({
          employees: employees.map((emp: BackendEmployee) => ({
            id:          emp.emp_number,
            employee_id: emp.employee_id    || '',
            fullName:    [emp.emp_firstname, emp.emp_middle_name, emp.emp_lastname].filter(Boolean).join(' '),
            firstname:   emp.emp_firstname   || '',
            lastname:    emp.emp_lastname    || '',
            middlename:  emp.emp_middle_name || '',
            gender:      resolveGender(emp.emp_gender),
            join_date:   emp.joined_date     || '',
            work_email:  emp.emp_work_email  || '',
            phone:       emp.emp_mobile      || '',
            dob:         emp.emp_birthday    || '',
            reports_to:  emp.emp_reportto    || '',
            email:       emp.emp_work_email  || '',
          })),
          totalCount,
        }),
        'Employee list fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'Failed to fetch employee list');
  }
}

// ── POST — create / update / detail / createData ──────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const { token, errorResponse: authError } = validateAuth(request);
    if (authError) return authError;

    const action = request.nextUrl.searchParams.get('action');

    // createData — no body needed
    if (action === 'createData') {
      const res = await httpClient.get<any>(
        BACKEND_API_ENDPOINTS.ORGEMPLOYEE.CREATE_EMPLOYEE_DATA,
        { token: token || '', showNotification: false }
      );
      return NextResponse.json(
        successResponse(encryptIfEnabled(unwrap(res)), res?.message || 'Employee create data fetched successfully'),
        { status: 200 }
      );
    }

    const rawBody = await request.json();
    const body = decryptIfEnabled<any>(rawBody);
    const id   = body?.id ? String(body.id) : null;

    // detail
    if (action === 'detail') {
      if (!id) return NextResponse.json(errorResponse('Employee ID is required', 400), { status: 400 });
      const { emp, message } = await fetchEmployeeDetail(id, token || '');
      if (!emp || typeof emp !== 'object')
        return NextResponse.json(errorResponse('Employee not found', 404), { status: 404 });
      return NextResponse.json(
        successResponse(encryptIfEnabled(mapEmployee(emp, id)), message || 'Employee fetched successfully'),
        { status: 200 }
      );
    }

    // update
    if (action === 'update') {
      if (!id) return NextResponse.json(errorResponse('Employee ID is required', 400), { status: 400 });
      const { id: _id, ...payload } = body;
      const res = await httpClient.post<BackendApiResponse>(
        `${BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${encodeURIComponent(id)}`,
        payload,
        { token: token || '', showNotification: false }
      );
      const raw = unwrap(res);
      const updated = (Array.isArray(raw) ? raw[0] : raw) as BackendEmployee | undefined;
      if (!updated || typeof updated !== 'object')
        return NextResponse.json(errorResponse('Employee updated but response payload was empty', 500), { status: 500 });
      return NextResponse.json(
        successResponse(encryptIfEnabled(mapEmployee(updated, id)), res?.message || 'Employee updated successfully'),
        { status: 200 }
      );
    }

    // create
    const res = await httpClient.post<BackendApiResponse>(
      BACKEND_API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE,
      body,
      { token: token || '', showNotification: false }
    );
    return NextResponse.json(
      successResponse(encryptIfEnabled(res.data), res?.message || 'Employee created successfully'),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }
    return handleApiError(error, 'Failed to process employee request');
  }
}
