export interface EwfTrendRow {
  month: string;
  credit: number;
  debit: number;
}

export interface EwfDashboardData {
  activeMembers: number;
  employeeContribution: number;
  employerContribution: number;
  loanOutstanding: number;
  fundValue: number;
  fundProfit: number;
  profitPercentage: number;
  balance: number;
  monthlyTrend: EwfTrendRow[];
}