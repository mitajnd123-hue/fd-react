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

export const columns = [
  { field: 'id', headerName: '#', width: 52, minWidth: 48, maxWidth: 60, sortable: false, filter: false, pinned: 'left' as const },
  { field: 'name', headerName: 'Name', minWidth: 130, flex: 1.5 },
  { field: 'point_per_team', headerName: 'Point Per Team', minWidth: 95, flex: 1 },
  { field: 'min_bid', headerName: 'Min Bid', minWidth: 78, flex: 0.9 },
  { field: 'bid_increase_by', headerName: 'Bid Increase By', minWidth: 90, flex: 1 },
  { field: 'max_player_per_team', headerName: 'Max Player Per Team', minWidth: 95, flex: 1 },
  { field: 'min_player_per_team', headerName: 'Min Player Per Team', minWidth: 95, flex: 1 },
  { field: 'min_female_player_per_team', headerName: 'Min Female Player Per Team', minWidth: 105, flex: 1.2 },
  { field: 'min_male_player_per_team', headerName: 'Min Male Player Per Team', minWidth: 100, flex: 1.1 },
  { field: 'status', headerName: 'Status', minWidth: 80, flex: 0.9 },
  { field: 'current_status', headerName: 'Current Status', minWidth: 95, flex: 1 },
  { field: 'action', headerName: 'Action', minWidth: 85, maxWidth: 95, width: 90, sortable: false, filter: false, pinned: 'right' as const },
];
