
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { EmployeeListUser } from "@/themes/nifty/components/view/org/employee-list/columns";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled, encryptIfEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from "@/utils/auth";
import { notification_alert } from "@/utils/notifications";
export interface EmployeeAgTableUser {
  id: number;
  employee_id: string;
  emp_number: string;
  fullName: string;
  firstname: string;
  lastname: string;
  middlename: string;
  gender: string;
  join_date: string;
  work_email: string;
  phone: string;
  dob: string;
  reports_to: string;
  email: string;
}
export interface EmployeeCommonData {
  employeeCode: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  nickName?: string;
  gender?: string;
  maritalStatus?: string;
  dob?: string;
  joiningDate: string;
  lastAppraisalDate?: string;
  nextAppraisalDate?: string;
  jobTitle?: string;
  jobCategory?: string;
  eeoCategoryCode?: string;
  reportsTo?: string;
  workStation?: string;
  streetAddress1?: string;
  streetAddress2?: string;
  city?: string;
  zipCode?: string;
  country?: string;
  nationality?: string;
  state?: string;
}

export interface EmployeeDetailData extends EmployeeCommonData {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  status: string;
  workTelephone: string;
}

const getAuthHeaders = (): Record<string, string> => ({
  Authorization: `Bearer ${getAccessToken() || ''}`,
});

const normalizeEmployeeDetail = (raw: any): EmployeeDetailData => {
  return {
    id: raw?.id || raw?.emp_number || raw?.employee_id,
    fullName: raw?.fullName || raw?.full_name || '',
    employeeCode: raw?.employeeCode || raw?.employee_code || raw?.employee_id || raw?.emp_number || '',
    firstName: raw?.firstName || raw?.first_name || raw?.emp_firstname || '',
    middleName: raw?.middleName || raw?.middle_name || raw?.emp_middle_name || '',
    lastName: raw?.lastName || raw?.last_name || raw?.emp_lastname || '',
    nickName: raw?.nickName || raw?.nick_name || '',
    gender: raw?.gender || raw?.emp_gender || '',
    maritalStatus: raw?.maritalStatus || raw?.marital_status || raw?.emp_marital_status || '',
    dob: raw?.dob || raw?.birth_date || raw?.emp_birthday || '',
    joiningDate: raw?.joiningDate || raw?.joined_date || raw?.join_date || '',
    lastAppraisalDate: raw?.lastAppraisalDate || raw?.last_appraisal_date || '',
    nextAppraisalDate: raw?.nextAppraisalDate || raw?.next_appraisal_date || '',
    jobTitle: raw?.jobTitle || raw?.job_title || raw?.job_title_code || '',
    jobCategory: raw?.jobCategory || raw?.job_category || raw?.eeo_cat_code || '',
    eeoCategoryCode: raw?.eeoCategoryCode || raw?.eeo_cat_code || raw?.job_category || '',
    reportsTo: raw?.reportsTo || raw?.reports_to || '',
    workStation: raw?.workStation || raw?.work_station || raw?.work_station_id || '',
    streetAddress1: raw?.streetAddress1 || raw?.street_address_1 || raw?.emp_street1 || '',
    streetAddress2: raw?.streetAddress2 || raw?.street_address_2 || raw?.emp_street2 || '',
    city: raw?.city || raw?.city_code || '',
    zipCode: raw?.zipCode || raw?.zip_code || raw?.emp_zipcode || '',
    country: raw?.country || raw?.country_code || raw?.coun_code || '',
    nationality: raw?.nationality || raw?.nation_code || '',
    state: raw?.state || raw?.province_code || raw?.provin_code || '',
    email: raw?.email || raw?.workEmail || raw?.emp_work_email || '',
    phone: raw?.phone || raw?.mobileNumber || raw?.emp_mobile || '',
    department: raw?.department || raw?.dept_name || '',
    designation: raw?.designation || raw?.job_title_code || raw?.job_title || '',
    status: raw?.status || raw?.emp_status || raw?.current_status || '',
    workTelephone: raw?.workTelephone || raw?.work_telephone || raw?.telephone || '',
  };
};

/**
 * Hook to fetch all employees
 * Returns the full list for client-side filtering/pagination
 */
export const useEmployee = (
  page: number = 1,
  pageSize: number = 10,
  sortField?: string,
  sortOrder?: 'asc' | 'desc',
  filters: Record<string, string> = {}
) => {
  return useQuery({
    queryKey: ["employee-list", page, pageSize, sortField, sortOrder, filters],
    queryFn: async () => {
      try {
        const token = getAccessToken() || '';

        // Build query string
        const params = new URLSearchParams({
          page: page.toString(),
          pageSize: pageSize.toString(),
        });

        if (sortField) params.append('sortField', sortField);
        if (sortOrder) params.append('sortOrder', sortOrder);

        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });

        const url = `${API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}?${params.toString()}`;
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error("Failed to fetch employee data");
        const result = await response.json();
        const decrypted = decryptIfEnabled<{
          employees?: EmployeeListUser[];
          totalCount?: number;
        }>(result.data as {
          employees?: EmployeeListUser[];
          totalCount?: number;
        });
        const employees = decrypted?.employees || [];
        const totalCount = decrypted?.totalCount || 0;

        return {
          employees: employees as EmployeeListUser[],
          totalCount,
        };
      } catch (error) {
        console.error("Error fetching employee list:", error);
        throw error;
      }
    },
    retry: 1,
    placeholderData: keepPreviousData,
  });
};

export type EmployeeCreateList = Record<string, string | number> | any[];

export interface EmployeeCreateMeta {
  countryList?: EmployeeCreateList;
  workstationList?: EmployeeCreateList;
  jobTitle?: EmployeeCreateList;
  jobcategoryList?: EmployeeCreateList;
  nationalityList?: EmployeeCreateList;
  provinceList?: EmployeeCreateList;
  [key: string]: any;
}

/**
 * Hook to fetch employee create metadata (actionCreateData)
 */
export const useEmployeeCreateData = () => {
  return useQuery({
    queryKey: ['employee-create-data'],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.ORGEMPLOYEE.CREATE_EMPLOYEE_DATA, {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch employee create data');
      }

      const result = await response.json();
      const decrypted = decryptIfEnabled<EmployeeCreateMeta>(result.data as EmployeeCreateMeta);
      return (decrypted || {}) as EmployeeCreateMeta;
    },
    staleTime: 1000 * 60 * 10,
  });
};

/**
 * Hook to fetch a single employee by ID
 */
export const useEmployeeById = (id: string | number) => {
  return useQuery<EmployeeDetailData>({
    queryKey: ["employee", id],
    queryFn: async () => {
      if (!id) {
        throw new Error('Employee ID is required');
      }
      const response = await fetch(API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE_DETAIL, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(encryptIfEnabled({ id })),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch employee (Status: ${response.status})`);
      }

      const result = await response.json();
      const decrypted = decryptIfEnabled<any>(result.data as any);
      const employee = normalizeEmployeeDetail(decrypted);

      if (!employee.employeeCode && !employee.firstName && !employee.lastName) {
        throw new Error("Employee not found");
      }

      return employee;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

/**
 * Common employee form fields
 */
export interface EmployeeFormData extends EmployeeCommonData {
  mobileNumber?: string;
  workTelephone?: string;
  workEmail?: string;
  email?: string;
  phone?: string;
  status: string;
}

/**
 * Employee create data interface
 */
export interface EmployeeCreateData extends Omit<EmployeeFormData, 'status'> {}
export type EmployeeUpdateData = EmployeeFormData;
/**
 * Hook to update an employee
 */
export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);

  const mutateAsync = useCallback(async ({ id, data }: { id: string | number; data: EmployeeFormData }) => {
    setIsPending(true);
    try {
      const response = await fetch(API_ENDPOINTS.ORGEMPLOYEE.UPDATE_EMPLOYEE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(encryptIfEnabled({ id, ...data })),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || 'Failed to update employee';
        notification_alert('danger', message, 'Error');
        throw new Error(message);
      }

      const result = await response.json();
      const decoded = decryptIfEnabled(result.data);
      notification_alert('success', result.message || 'Employee updated successfully', 'Success');

      await queryClient.invalidateQueries({
        queryKey: ["employee", id],
        refetchType: 'none',
      });
      await queryClient.invalidateQueries({ queryKey: ["employee-list"] });

      return decoded;
    } finally {
      setIsPending(false);
    }
  }, [queryClient]);

  return { mutateAsync, isPending };
};

/**
 * Hook to create an employee
 */
export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);

  const mutateAsync = useCallback(async (data: EmployeeCreateData) => {
    setIsPending(true);
    try {
      const response = await fetch(API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(encryptIfEnabled(data)),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || 'Failed to create employee';
        notification_alert('danger', message, 'Error');
        const err = new Error(message) as Error & {
          errors?: Record<string, string[]>;
        };
        if (errorData?.errors) {
          err.errors = errorData.errors as Record<string, string[]>;
        }
        throw err;
      }

      const result = await response.json();
      const decoded = decryptIfEnabled(result.data);
      notification_alert('success', result.message || 'Employee created successfully', 'Success');

      await queryClient.invalidateQueries({ queryKey: ["employee-list"] });

      return decoded;
    } finally {
      setIsPending(false);
    }
  }, [queryClient]);

  return { mutateAsync, isPending };
};
