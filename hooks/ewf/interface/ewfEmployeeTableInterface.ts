export type OptInRow = {
  id: number;
  empNumber: string;
  employee: string;
  month: string;
  totalContribution: number;
  profitShare: number;
  contributionPercent: number;
  status: 'APPROVED' | 'PENDING';
  approvedBy: string;
};

export type OptOutRow = {
  id: number;
  empNumber: string;
  employee: string;
  month: string;
  totalContribution: number;
  refundContribution: number;
  refundPercent: number;
  retainedAmount: number;
  optOutDate: string;
  optOutStatus: 'APPROVED' | 'PENDING';
};