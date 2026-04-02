"use client";

import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";
import { getAccessToken } from "@/utils/auth";
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { NavigationContext, UseNavigationParams } from "./interface/navigationInterface";
/**
 * Hook to fetch navigation context for sidebar visibility and active state.
 */
export const useNavigation = ({ path, returnUrl }: UseNavigationParams = {}) => {
  return useQuery<NavigationContext>({
    queryKey: ["navigation-context", path, returnUrl],
    queryFn: async () => {
      const token = getAccessToken() || "";

      // if (!token) {
      //   throw new Error("Authentication required");
      // }

      const params = new URLSearchParams();
      if (path) params.append("path", path);
      if (returnUrl) params.append("returnUrl", returnUrl);

      const url = params.toString()
        ? `${API_ENDPOINTS.NAVIGATION.CONTEXT}?${params.toString()}`
        : API_ENDPOINTS.NAVIGATION.CONTEXT;

      const response = await fetchWithAuthGuard(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch navigation context");
      }

      return decryptIfEnabled(result.data) as NavigationContext;
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};