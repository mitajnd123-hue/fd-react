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

export const getColumns = (t: (key: string) => string) => [
  { field: 'id', headerName: t('configuration.colNo'), width: 52, minWidth: 48, maxWidth: 60, sortable: false, filter: false, pinned: 'left' as const },
  { field: 'name', headerName: t('configuration.colName'), minWidth: 130, flex: 1.5 },
  { field: 'point_per_team', headerName: t('configuration.colPointPerTeam'), minWidth: 95, flex: 1 },
  { field: 'min_bid', headerName: t('configuration.colMinBid'), minWidth: 78, flex: 0.9 },
  { field: 'bid_increase_by', headerName: t('configuration.colBidIncreaseBy'), minWidth: 90, flex: 1 },
  { field: 'max_player_per_team', headerName: t('configuration.colMaxPlayerPerTeam'), minWidth: 95, flex: 1 },
  { field: 'min_player_per_team', headerName: t('configuration.colMinPlayerPerTeam'), minWidth: 95, flex: 1 },
  { field: 'min_female_player_per_team', headerName: t('configuration.colMinFemalePlayerPerTeam'), minWidth: 105, flex: 1.2 },
  { field: 'min_male_player_per_team', headerName: t('configuration.colMinMalePlayerPerTeam'), minWidth: 100, flex: 1.1 },
  { field: 'status', headerName: t('configuration.colStatus'), minWidth: 80, flex: 0.9 },
  { field: 'current_status', headerName: t('configuration.colCurrentStatus'), minWidth: 95, flex: 1 },
  { field: 'action', headerName: t('configuration.colAction'), minWidth: 85, maxWidth: 95, width: 90, sortable: false, filter: false, pinned: 'right' as const },
];
