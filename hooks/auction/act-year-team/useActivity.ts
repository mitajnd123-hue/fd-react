import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { decryptIfEnabled, encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { getAccessToken } from '@/utils/auth';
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

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

interface BackendResponse<T> {
  code: number;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

type MixedApiResponse<T> = ApiResponse<T> | BackendResponse<T> | T;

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

// Extracts error message from response object
function getErrorMsg(result: unknown, fallback: string): string {
  if (!result || typeof result !== 'object') return fallback;
  const obj = result as Partial<ApiResponse<unknown>> & Partial<BackendResponse<unknown>>;
  return parseValidationErrors(obj.errors) || obj.message || fallback;
}

// Extracts and decrypts data from mixed response formats
function extractData<T>(result: MixedApiResponse<T>, fallback: string): T {
  if (result && typeof result === 'object') {
    const wrapped = result as Partial<ApiResponse<T> & BackendResponse<T>>;
    const isSuccess = typeof wrapped.success === 'boolean' ? wrapped.success : wrapped.code === 200;
    const hasData = wrapped.data !== undefined && wrapped.data !== null;
    
    if (!isSuccess || !hasData) {
      throw new Error(getErrorMsg(wrapped, fallback));
    }
    return decryptIfEnabled(wrapped.data) as T;
  }
  return decryptIfEnabled(result) as T;
}

// Generic request handler with encryption, error handling, and decryption
async function makeApiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'DELETE',
  payload?: unknown,
  mode?: 'edit' | 'view'
): Promise<T> {
  const encryptionEnabled = isEncryptionEnabled();
  const obj = (typeof payload === 'object' && payload ? payload : {}) as Record<string, unknown>;
  const final = mode ? { ...obj, mode } : obj;
  const encrypted = encryptionEnabled ? encryptIfEnabled(final) : final;
  
  if (encryptionEnabled && typeof encrypted !== 'string') {
    throw new Error('Encryption failed');
  }

  const getHeaders = () => {
    const token = getAccessToken() || '';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const response = await fetch(endpoint, {
    method,
    credentials: 'include',
    headers: getHeaders(),
    body: method !== 'GET' ? JSON.stringify(encryptionEnabled ? { payload: encrypted } : final) : undefined,
    cache: 'no-store',
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getErrorMsg(result, `Request failed (${response.status})`));
  return extractData<T>(result as MixedApiResponse<T>, 'Invalid response');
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
  const data = await makeApiRequest<unknown>(API_ENDPOINTS.AUCTION.ACT_YEAR_TEAM, 'POST', year?.trim() ? { year } : {},);
  return {
    years: normalizeYears(data),
    teams: normalizeRows(data),
  };
}

// Fetches single-team details used by edit and players screens.
async function fetchActivityTeamDetails(team: string, year?: string, mode?: 'edit' | 'view'): Promise<ActivityTeamDetails> {
  const data = await makeApiRequest<unknown>(
    API_ENDPOINTS.AUCTION.TEAM_PLAYERS, 
    'POST', 
    { team, ...(year ? { year } : {}) },
    mode
  );
  const details = normalizeTeamDetails(data);
  if (details.success === false) throw new Error('Invalid team details');
  return details;
}

// Updates captain/vice-captain/mentor for a team.
async function updateActivityTeamLeadership(payload: UpdateActivityTeamLeadershipPayload): Promise<UpdateActivityTeamLeadershipResponse> {
  const data = await makeApiRequest<UpdateActivityTeamLeadershipResponse>(API_ENDPOINTS.AUCTION.TEAM_PLAYERS, 'POST', payload);
  return data ?? { success: true };
}

// Deletes team record by id (preferred), with team/year as fallback.
async function deleteActivityTeam(payload: DeleteActivityTeamPayload): Promise<DeleteActivityTeamResponse> {
  const data = await makeApiRequest<DeleteActivityTeamResponse>(API_ENDPOINTS.AUCTION.ACT_YEAR_TEAM, 'DELETE', payload);
  return data ?? { success: true };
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

