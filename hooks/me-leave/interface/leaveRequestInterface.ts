// Leave Request and History interfaces for the leave module

export interface PartialDayPayload {
  from_date: string;
  partial_type: 'late' | 'early' | 'intervening';
  comment: string;
  late_minutes?: number;
  early_minutes?: number;
  intervening_minutes?: number;
  intervening_start_time?: string;
  intervening_end_time?: string;
}

export interface LeaveRequestPayload {
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason?: string;
  duration_type?: string;
  per_day_data?: string;
  length_days?: number;
}

export interface LeaveHistoryParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
  'search[value]'?: string;
  'order[0][column]'?: number;
  'order[0][dir]'?: 'asc' | 'desc';
}

export interface LeaveHistoryRow {
  leave_date: string;
  leave_type: string;
  status: string;
  requested_by: string;
  applied_on: string;
  leave_note: string;
  rejection_reason: string;
  action_meta?: {
    type: 'leave';
    id: number;
    status: number;
    can_view: boolean;
    can_edit: boolean;
    can_cancel: boolean;
    view_url: string;
    edit_url?: string | null;
    cancel_url?: string | null;
  };
  actions: string;
}

export interface CancelLeavePayload {
  leave_id: number;
  comment?: string;
}

export interface UpdateLeavePayload {
  leave_id: number;
  from_date: string;
  to_date: string;
  leave_type_id: number;
  leave_reason: string;
  duration_type: string;
  per_day_data: string;
  length_days: number;
}
