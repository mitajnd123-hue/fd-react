export interface ActivityYearTeamRow {
  id?: number | string;
  year?: string;
  activity_year?: string;
  team?: string;
  team_name?: string;
  lead?: string;
  lead_name?: string;
  captain_picture?: string;
  color?: string;
  [key: string]: unknown;
}

export interface ActivityYearOption {
  id?: number;
  year_code?: string;
  year?: string;
  status?: string;
}

export interface ActivityTeamsListResponse {
  years: ActivityYearOption[];
  teams: ActivityYearTeamRow[];
}

export interface ActivityTeamPlayerOption {
  id: number;
  emp_number: number | null;
  full_name: string;
  buy_points: number | null;
  profile_picture: string | null;
}

export interface ActivityTeamMentorOption {
  emp_number: number | null;
  full_name: string | null;
}

export interface ActivityTeamDetails {
  success: boolean;
  captain_emp_number: number | null;
  captain_name: string | null;
  vice_captain_emp_number: number | null;
  vice_captain_name: string | null;
  assigned_points: number;
  used_points: number;
  selected_team_mentor: ActivityTeamMentorOption;
  all_mentors: ActivityTeamMentorOption[];
  boys_count: number;
  girls_count: number;
  total_count: number;
  players: ActivityTeamPlayerOption[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface UpdateActivityTeamLeadershipPayload {
  team: string;
  year?: string;
  captain_emp_number: number;
  vice_captain_emp_number?: number | null;
  mentor_emp_number?: number | null;
}

export interface DeleteActivityTeamPayload {
  id?: number | string;
  team: string;
  year?: string;
}

export interface UpdateActivityTeamLeadershipResponse {
  success: boolean;
  team?: string;
  year?: string;
  captain_emp_number?: number | null;
  vice_captain_emp_number?: number | null;
  mentor_emp_number?: number | null;
}

export interface DeleteActivityTeamResponse {
  success: boolean;
  id?: number;
  team?: string;
  year?: string;
}
