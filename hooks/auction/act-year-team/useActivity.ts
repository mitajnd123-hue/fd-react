import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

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

interface ApiResponse<T> {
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

interface UpdateActivityTeamLeadershipResponse {
  success: boolean;
  team?: string;
  year?: string;
  captain_emp_number?: number | null;
  vice_captain_emp_number?: number | null;
  mentor_emp_number?: number | null;
}

interface DeleteActivityTeamResponse {
  success: boolean;
  id?: number;
  team?: string;
  year?: string;
}

// Shared React Query keys for activity endpoints.
const ACTIVITY_QUERY_KEYS = {
  teamsBase: ['activity', 'teams'] as const,
  teams: (year?: string) => ['activity', 'teams', year || ''] as const,
  teamDetailsBase: (team: string, year?: string) => ['activity', 'team-details', team.trim(), year || ''] as const,
  teamDetails: (team: string, year?: string, mode: 'edit' | 'view' = 'view') => ['activity', 'team-details', team.trim(), year || '', mode] as const,
};

// Adds auth token for API calls.
function getAuthHeaders() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function getErrorMessage(result: ApiResponse<unknown> | null, fallback: string): string {
  if (!result) return fallback;
  const validationMessage = result.errors
    ? Object.values(result.errors)[0]?.[0]
    : null;

  return validationMessage || result.message || fallback;
}

// Normalizes team rows from multiple backend response shapes.
function normalizeRows(data: unknown): ActivityYearTeamRow[] {
  if (Array.isArray(data)) return data as ActivityYearTeamRow[];
  if (Array.isArray((data as { teams?: unknown[] })?.teams)) return (data as { teams: ActivityYearTeamRow[] }).teams;
  if (Array.isArray((data as { items?: unknown[] })?.items)) return (data as { items: ActivityYearTeamRow[] }).items;
  if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: ActivityYearTeamRow[] }).data;
  return [];
}

// Normalizes year master data from backend payload.
function normalizeYears(data: unknown): ActivityYearOption[] {
  if (Array.isArray((data as { years?: unknown[] })?.years)) {
    return (data as { years: ActivityYearOption[] }).years;
  }
  return [];
}

// Ensures team details object always contains safe defaults.
function normalizeTeamDetails(data: unknown): ActivityTeamDetails {
  const payload = (data ?? {}) as Partial<ActivityTeamDetails>;
  return {
    success: payload.success ?? true,
    captain_emp_number: payload.captain_emp_number ?? null,
    captain_name: payload.captain_name ?? null,
    vice_captain_emp_number: payload.vice_captain_emp_number ?? null,
    vice_captain_name: payload.vice_captain_name ?? null,
    assigned_points: payload.assigned_points ?? 0,
    used_points: payload.used_points ?? 0,
    selected_team_mentor: payload.selected_team_mentor ?? { emp_number: null, full_name: null },
    all_mentors: payload.all_mentors ?? [],
    boys_count: payload.boys_count ?? 0,
    girls_count: payload.girls_count ?? 0,
    total_count: payload.total_count ?? 0,
    players: payload.players ?? [],
  };
}

// Fetches teams list (optionally filtered by year).
async function fetchActivityTeams(year?: string): Promise<ActivityTeamsListResponse> {
  const encryptionEnabled = isEncryptionEnabled();
  const payload = year ? { year } : {};
  const encryptedPayload = encryptIfEnabled(payload);

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt activity teams payload');
  }

  const requestBody = encryptionEnabled
    ? { payload: encryptedPayload }
    : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.ACT_YEAR_TEAM, {
    method: 'POST',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(requestBody),
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType || 'unknown'}: ${text.slice(0, 80)}`);
  }

  const result = (await response.json()) as ApiResponse<unknown>;
  if (!response.ok || !result.success) {
    throw new Error(getErrorMessage(result, `Failed to fetch activity teams (${response.status})`));
  }

  const decrypted = decryptIfEnabled(result.data);
  return {
    years: normalizeYears(decrypted),
    teams: normalizeRows(decrypted),
  };
}

// Fetches single-team details used by edit and players screens.
// mode: 'edit' returns minimal data (only emp_number + full_name), 'view' or undefined returns full data
async function fetchActivityTeamDetails(team: string, year?: string, mode?: 'edit' | 'view'): Promise<ActivityTeamDetails> {
  const encryptionEnabled = isEncryptionEnabled();
  const requestPayload = {
    team,
    ...(year ? { year } : {}),
    ...(mode ? { mode } : {}),
  };
  const encryptedPayload = encryptIfEnabled(requestPayload);

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt activity team details payload');
  }

  const requestBody = encryptionEnabled
    ? { payload: encryptedPayload }
    : requestPayload;

  const response = await fetch(API_ENDPOINTS.AUCTION.TEAM_PLAYERS, {
    method: 'POST',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(requestBody),
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType || 'unknown'}: ${text.slice(0, 80)}`);
  }

  const result = (await response.json()) as ApiResponse<unknown>;
  if (!response.ok || !result.success) {
    throw new Error(getErrorMessage(result, `Failed to fetch activity team details (${response.status})`));
  }

  const decrypted = decryptIfEnabled(result.data);
  const teamDetails = normalizeTeamDetails(decrypted);

  if (teamDetails.success === false) {
    throw new Error('Invalid activity team details payload');
  }

  return teamDetails;
}

// Updates captain/vice-captain/mentor for a team.
async function updateActivityTeamLeadership(payload: UpdateActivityTeamLeadershipPayload,): Promise<UpdateActivityTeamLeadershipResponse> {
  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptIfEnabled(payload);

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt activity update payload');
  }

  const requestBody = encryptionEnabled
    ? { payload: encryptedPayload }
    : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.TEAM_PLAYERS, {
    method: 'POST',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(requestBody),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType || 'unknown'}: ${text.slice(0, 80)}`);
  }

  const result = (await response.json()) as ApiResponse<UpdateActivityTeamLeadershipResponse>;
  if (!response.ok || !result.success) {
    throw new Error(getErrorMessage(result, `Failed to update leadership (${response.status})`));
  }

  const decrypted = decryptIfEnabled(result.data);
  return (decrypted ?? { success: true }) as UpdateActivityTeamLeadershipResponse;
}

// Deletes one team record by id (preferred), with team/year as fallback.
async function deleteActivityTeam(payload: DeleteActivityTeamPayload): Promise<DeleteActivityTeamResponse> {
  const encryptionEnabled = isEncryptionEnabled();
  const encryptedPayload = encryptIfEnabled(payload);

  if (encryptionEnabled && typeof encryptedPayload !== 'string') {
    throw new Error('Failed to encrypt activity team delete payload');
  }

  const requestBody = encryptionEnabled
    ? { payload: encryptedPayload }
    : payload;

  const response = await fetch(API_ENDPOINTS.AUCTION.ACT_YEAR_TEAM, {
    method: 'DELETE',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(requestBody),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType || 'unknown'}: ${text.slice(0, 80)}`);
  }

  const result = (await response.json()) as ApiResponse<DeleteActivityTeamResponse>;
  if (!response.ok || !result.success) {
    throw new Error(getErrorMessage(result, `Failed to delete team (${response.status})`));
  }

  const decrypted = decryptIfEnabled(result.data);
  return (decrypted ?? { success: true }) as DeleteActivityTeamResponse;
}

// Query hook for activity team listing.
export function useActivityTeams(year?: string): UseQueryResult<ActivityTeamsListResponse, Error> {
  return useQuery<ActivityTeamsListResponse, Error>({
    queryKey: ACTIVITY_QUERY_KEYS.teams(year),
    queryFn: () => fetchActivityTeams(year),
    staleTime: 60_000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

// Query hook for activity team details.
// mode: 'edit' fetches minimal data for dropdown (emp_number + full_name only)
export function useActivityTeamDetails(team: string, year?: string, mode?: 'edit' | 'view'): UseQueryResult<ActivityTeamDetails, Error> {
  const teamName = (team || '').trim();
  const queryMode: 'edit' | 'view' = mode || 'view';

  return useQuery<ActivityTeamDetails, Error>({
    queryKey: ACTIVITY_QUERY_KEYS.teamDetails(teamName, year, queryMode),
    queryFn: () => fetchActivityTeamDetails(teamName, year, mode),
    enabled: !!teamName,
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useUpdateActivityTeamLeadership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateActivityTeamLeadership,
    onSuccess: (_, variables) => {
      const normalizedTeam = variables.team.trim();
      queryClient.invalidateQueries({ queryKey: ACTIVITY_QUERY_KEYS.teamsBase });
      queryClient.invalidateQueries({
        queryKey: ACTIVITY_QUERY_KEYS.teamDetailsBase(normalizedTeam, variables.year),
      });
    },
  });
}

export function useDeleteActivityTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteActivityTeam,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ACTIVITY_QUERY_KEYS.teamsBase });

      const normalizedTeam = variables.team.trim();
      if (normalizedTeam) {
        queryClient.invalidateQueries({
          queryKey: ACTIVITY_QUERY_KEYS.teamDetailsBase(normalizedTeam, variables.year),
        });
      }
    },
  });
}

