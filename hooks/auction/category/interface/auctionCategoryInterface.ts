export interface AuctionCategoryItem {
  id: number;
  auction_id: number;
  category_name: string;
  year: string;
  year_code: string;
  min_player: number | null;
  max_player: number | null;
  min_bid: number | null;
  increment: number | null;
  created_at: string;
  modified_at: string;
  auction_name?: string;
}

export interface AuctionYearOption {
  id: number;
  year_code: string;
  year: string;
  status: string;
}

export interface AuctionOption {
  id: number;
  name: string;
  year: string;
}

export type ListData = {
  year: string;
  years: AuctionYearOption[];
  auctions: AuctionOption[];
  total_count: number;
  page: number;
  pageSize: number;
  items: AuctionCategoryItem[];
};

export type DetailData = {
  item: AuctionCategoryItem;
  years: AuctionYearOption[];
  auctions: AuctionOption[];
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

export type ProxySuccess<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type HookMode = 'list' | 'view' | 'create' | 'update';

export type CategoryForm = {
  auction_id: string;
  year: string;
  category_name: string;
  min_player: string;
  max_player: string;
  min_bid: string;
  increment: string;
};

export interface ActionSidebarProps {
  mode: 'create' | 'update';
  isLoading: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
  cancelHref: string;
  onCancelClick?: () => void;
  label?: string;
}

export interface BiddingRulesFormProps {
  form: any;
  setFormField: (field: keyof CategoryForm, value: any) => void;
  disabled?: boolean;
}

export interface GeneralInfoFormProps {
  form: any;
  years: Array<{ year_code: string; year: string }>;
  auctions: Array<{ id: number | string; name: string }>;
  setFormField: (field: keyof CategoryForm, value: any) => void;
  touchField?: (field: keyof CategoryForm) => void;
  disabled?: boolean;
  errors?: Record<string, string>;
}

export interface PlayersLimitsCardProps {
  form: any;
  setFormField: (field: keyof CategoryForm, value: any) => void;
  disabled?: boolean;
}
export interface AuctionCategoryTableRow {
  id: number;
  auction_id: number;
  category_name: string;
  year: string;
  min_player: number;
  max_player?: number | null;
  min_bid: number;
  increment: number;
}
