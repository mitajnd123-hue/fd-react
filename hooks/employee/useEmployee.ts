import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { EmployeeListUser } from "@/themes/nifty/components/view/org/employee-list/columns";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import { notification_alert } from "@/utils/notifications";

export interface EmployeeCommonData {
  employeeCode: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  nickName?: string;
  gender?: string | number;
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
  Authorization: `Bearer ${getAccessToken()}`,
});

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
          headers: getAuthHeaders(),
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

export type EmployeeCreateList = Record<string, string | number> | unknown[];

export interface EmployeeCreateMeta {
  countryList?: EmployeeCreateList;
  workstationList?: EmployeeCreateList;
  jobTitle?: EmployeeCreateList;
  jobcategoryList?: EmployeeCreateList;
  nationalityList?: EmployeeCreateList;
  provinceList?: EmployeeCreateList;
  [key: string]: unknown;
}

/**
 * Hook to fetch employee create metadata (actionCreateData)
 */
export const useEmployeeCreateData = () => {
  return useQuery({
    queryKey: ['employee-create-data'],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.ORGEMPLOYEE.CREATE_EMPLOYEE_DATA, {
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
      const token = getAccessToken() || '';
      // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      const response = await fetch(`${API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${id}`, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch employee (Status: ${response.status})`);
      }

      const result = await response.json();
      const employee = decryptIfEnabled<EmployeeDetailData>(result.data as EmployeeDetailData);

      if (!employee) throw new Error("Employee not found");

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

  const mutateAsync = useCallback(async ({ id, data }: { id: BigInteger | number; data: EmployeeFormData }) => {
    setIsPending(true);
    try {
      const response = await fetch(`${API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(data),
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
        body: JSON.stringify(data),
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
