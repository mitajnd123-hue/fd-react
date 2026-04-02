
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

export const getColumns = (t: (key: string) => string) => [
  { field: 'id', headerName: t('category.colNo'), width: 60 },
  { field: 'auction_id', headerName: t('category.colAuctionId'), width: 110 },
  { field: 'category_name', headerName: t('category.colCategoryName'), flex: 2, minWidth: 100, maxWidth: 240 },
  { field: 'year', headerName: t('category.colYear'), width: 120 },
  { field: 'min_player', headerName: t('category.colMinPlayer'), width: 105, minWidth: 105 },
  { field: 'max_player', headerName: t('category.colMaxPlayer'), flex: 2, minWidth: 105 },
  { field: 'min_bid', headerName: t('category.colMinBid'), width: 100 },
  { field: 'increment', headerName: t('category.colIncrement'), width: 100 },
  { field: 'action', headerName: t('category.colAction'), flex: 1, minWidth: 210 },
];
