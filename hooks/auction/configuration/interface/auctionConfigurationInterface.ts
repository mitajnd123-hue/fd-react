export interface AuctionConfigurationItem {
  id: number;
  name: string;
  year: string;
  point_per_team: number | null;
  min_bid: number | null;
  bid_increase_by: number | null;
  max_player_per_team: number | null;
  min_player_per_team: number | null;
  min_female_player_per_team: number | null;
  min_male_player_per_team: number | null;
  status: string;
  current_status: string | null;
}

export type AuctionConfigurationResponseData = {
  total_count: number;
  page: number;
  pageSize: number;
  items: AuctionConfigurationItem[];
};

export type BackendResponse<T> = {
  status: string;
  message: string;
  code: number;
  data: T;
};

export type SuccessResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type ApiResponse<T> = SuccessResponse<T> | BackendResponse<T> | T;

export interface AuctionConfigurationGridRow {
  id: number;
  name: string;
  point_per_team: number | null;
  min_bid: number | null;
  bid_increase_by: number | null;
  max_player_per_team: number | null;
  min_player_per_team: number | null;
  min_female_player_per_team: number | null;
  min_male_player_per_team: number | null;
  status: string;
  current_status: string | null;
}