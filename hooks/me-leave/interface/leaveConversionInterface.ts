// Leave Conversion interfaces for the leave module

export interface LeaveConversionParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  leave_type?: number[];
  status?: number[];
}

export interface LeaveConversionRow {
  requested_date: string;
  from_leave_type_name: string;
  to_leave_type_name: string;
  leave_used: string;
  leave_credited: string;
  status_label: string;
  status_class: string;
  requested_by: string;
  approved_date: string;
  rejection_reason: string;
  action_meta?: {
    type: 'conversion';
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

export interface ConversionOption {
  value: number;
  label: string;
}

export interface ConvertPartialPayload {
  leave_used: number;
}

export interface ConversionViewDetail {
  employee: { name: string; job_title: string; profile_pic: string | null };
  from_leave_type: string;
  to_leave_type: string;
  leave_used: number;
  leave_credited: number;
  requested_on: string;
  note: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}
