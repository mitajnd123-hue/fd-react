import { useQuery } from "@tanstack/react-query";
import { EmployeeAgTableUser } from "@/themes/nifty/components/view/org/employee-ag/columns";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";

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
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';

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
        const decrypted = decryptIfEnabled(result.data);
        // const { employees = [], totalCount = 0 } = result.data || {};
        const employees = decrypted?.employees || [];
        const totalCount = decrypted?.totalCount || 0;

        return {
          employees: employees as EmployeeAgTableUser[],
          totalCount: totalCount
        };
      } catch (error) {
        console.error("Error fetching employee list:", error);
        throw error;
      }
    },
    staleTime: 1000 * 30, // 30 seconds
    retry: 1,
  });
};

/**
 * Hook to fetch a single employee by ID from the list
 */
export const useEmployeeById = (id: number) => {
  return useQuery({
    queryKey: ["employee", id],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
      // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      const response = await fetch(`${API_ENDPOINTS.ORGEMPLOYEE.GET_EMPLOYEE}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch employee data");

      const result = await response.json();
      const decrypted = decryptIfEnabled(result.data);
      const users: EmployeeAgTableUser[] = decrypted?.employees || [];
      const user = users.find((u) => u.id === id);

      if (!user) throw new Error("User not found");

      return user;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};
