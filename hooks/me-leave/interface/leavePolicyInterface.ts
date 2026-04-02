// Leave Policy and Balance History interfaces for the leave module

export interface LeavePolicyItem {
  id: number;
  title: string;
  leave_type_id: number;
  content: string;
}

export interface LeavePoliciesResponse {
  year: number;
  policies: LeavePolicyItem[];
}

export interface LeaveBalanceHistoryRow {
  transaction_date: string;
  transaction_date_iso: string;
  change: number;
  balance: number;
  reason: string;
}

export interface LeaveBalanceHistoryResponse {
  leave_id: number;
  year: number;
  rows: LeaveBalanceHistoryRow[];
}

export interface LeaveTypePolicyResponse {
  leave_id: number;
  year: number;
  policy: LeavePolicyItem | null;
}
