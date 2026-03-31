export interface AuctionTeamOption {
  code: string;
  name: string;
}

export interface AuctionTeamPlayerItem {
  id: number;
  full_name?: string;
  emp_number: number | null;
  name: string;
  category_name: string;
  profile_picture: string | null;
}

export interface AuctionUnsoldPlayerItem {
  id: number;
  emp_number: number | null;
  name: string;
  category_name: string;
  status: string;
  profile_picture: string | null;
}


export interface AuctionYearOption {
  id?: number;
  year_code?: string;
  year?: string;
  status?: string;
}

export interface AuctionCategoryOption {
  id: number;
  category_name: string;
}

export type ListData = {
  mode: 'team' | 'unsold' | 'add';
  year: string;
  years?: AuctionYearOption[];
  teams: AuctionTeamOption[];
  categories?: AuctionCategoryOption[];
  total_count: number;
  page?: number;
  pageSize?: number;
  total_pages?: number;
  items: AuctionTeamPlayerItem[] | AuctionUnsoldPlayerItem[];
};

export type CreatePlayersData = {
  auction_id: number;
  year: string;
  category_id: number;
  created_count: number;
  created_items: Array<{ emp_number: number }>;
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

export type MixedApiResponse<T> = SuccessResponse<T> | BackendResponse<T> | T;

export interface AuctionPlayerCardProps {
    id: number;
    name: string;
    empNumber: number | null;
    categoryName: string;
    profilePicture: string | null;
    basePath: string;
}