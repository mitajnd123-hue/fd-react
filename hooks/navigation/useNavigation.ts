"use client";

import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { decryptIfEnabled } from "@/utils/enAndDecUtils";

export interface NavigationVisibility {
  me: boolean;
  my_team: boolean;
  org: boolean;
  pms_admin: boolean;
  aps_admin: boolean;
  time_attend: boolean;
  performance_review: boolean;
  ewf: boolean;
  event_management: boolean;
  auction: boolean;
  help_desk: boolean;
  event: boolean;
}

export type NavigationActive = Record<string, boolean>;

export interface NavigationContext {
  exist_roles: string[];
  exist_permission: string[];
  module_id: string;
  controller_id: string;
  action_id: string;
  return_url: string | null;
  is_manager: boolean;
  visibility: NavigationVisibility;
  active: NavigationActive;
}

interface UseNavigationParams {
  path?: string;
  returnUrl?: string;
}

/**
 * Hook to fetch navigation context for sidebar visibility and active state.
 */
export const useNavigation = ({ path, returnUrl }: UseNavigationParams = {}) => {
  return useQuery<NavigationContext>({
    queryKey: ["navigation-context", path, returnUrl],
    queryFn: async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : "";

      if (!token) {
        throw new Error("Authentication required");
      }

      const params = new URLSearchParams();
      if (path) params.append("path", path);
      if (returnUrl) params.append("returnUrl", returnUrl);

      const url = params.toString()
        ? `${API_ENDPOINTS.NAVIGATION.CONTEXT}?${params.toString()}`
        : API_ENDPOINTS.NAVIGATION.CONTEXT;

      const response = await fetch(url, {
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