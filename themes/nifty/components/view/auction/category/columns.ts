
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

export const columns = [
  { field: 'id', headerName: 'No.', width: 60 },
  { field: 'auction_id', headerName: 'Auction ID', width: 110 },
  { field: 'category_name', headerName: 'Category Name', flex: 2, minWidth: 100, maxWidth: 240 },
  { field: 'year', headerName: 'Year', width: 120 },
  { field: 'min_player', headerName: 'Min Player', width: 105, minWidth: 105 },
  { field: 'max_player', headerName: 'Max Player', flex: 2, minWidth: 105, valueGetter: (params: any) => params.data.max_player ?? '(not set)' },
  { field: 'min_bid', headerName: 'Min Bid', width: 100 },
  { field: 'increment', headerName: 'Increment', width: 100 },
  { field: 'action', headerName: 'Action', flex: 1, minWidth: 210 },
];
