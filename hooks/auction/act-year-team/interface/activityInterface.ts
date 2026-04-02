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
  active_status?: string | null;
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

export interface ActivityYearTeamCardData {
    id: number | string;
    year: string;
    team: string;
    lead: string;
    avatarSrc: string;
    played: number;
    wins: number;
    losses: number;
    ties: number;
    total_points: number;
}

export interface ActivityYearTeamCardProps {
    team: ActivityYearTeamCardData;
    index: number;
    showDeleteModal: boolean;
    onPlayersClick: () => void;
    onEditClick: () => void;
    onOpenDelete: () => void;
    onCloseDelete: () => void;
    onConfirmDelete: () => Promise<void> | void;
}

export type TeamCardData = ActivityYearTeamCardData;

export interface RoleSelectorOption {
  label: string;
  value: string;
}

export interface RoleSelectorProps {
  label: string;
  options: RoleSelectorOption[];
  value: string;
  onChange: (value: string) => void;
  color: 'primary' | 'info' | 'warning' | 'danger' | 'success';
  classes: string;
}

export interface TeamBudgetCardProps {
  available: number;
  spentPerc: number;
  totalBudget: number;
  totalSpent: number;
  formatAmount: (value: number) => string;
}

export interface TeamMentorCardProps {
  fullName: string;
  empNumber: number | null;
  profilePicture?: string;
}

export interface TeamPlayerCardProps {
    id: number;
    name: string;
    role: 'CAPTAIN' | 'VICE CAPTAIN' | 'PLAYER';
    points: number;
    activeStatus: string;
    profilePicture: string | null;
    basePath: string;
    formatAmount: (value: number) => string;
}

export interface TeamStatsCardProps {
  totalPlayers: number;
  boys: number;
  girls: number;
}
export interface BackendResponse<T> {
  code: number;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export type MixedApiResponse<T> = ApiResponse<T> | BackendResponse<T> | T;