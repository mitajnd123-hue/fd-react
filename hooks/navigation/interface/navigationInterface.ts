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

export interface UseNavigationParams {
  path?: string;
  returnUrl?: string;
}