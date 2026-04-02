// Comp-Off interfaces for the leave module

export interface CompOffParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  status?: number[];
  'search[value]'?: string;
}

export interface CompOffRow {
  created_at: string;
  from_date: string;
  duration: string;
  status_label: string;
  status_class: string;
  reason: string;
  attendance_verified: string;
  rejection_reason: string;
  // Raw fields for edit pre-fill
  from_date_raw?: string;
  to_date_raw?: string;
  half_day?: number;
  session?: number | null;
  from_session?: number | null;
  to_session?: number | null;
  action_meta?: {
    type: 'comp_off';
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

export interface CompOffRequestPayload {
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export interface UpdateCompOffPayload {
  id: number;
  comp_off_date: string;
  half_day?: 1;
  session?: 1 | 2;
  from_session?: 1 | 2;
  to_session?: 1 | 2;
  note: string;
}

export interface CompOffViewDetail {
  employee: { name: string; job_title: string; department: string; location: string; profile_pic: string | null };
  request_type: string;
  date_range: string;
  credit_days: string;
  requested_on: string;
  attendance_verified: boolean;
  attendance_summary: string | null;
  reason: string;
  rejection_reason: string;
  status: { code: number; label: string; badge_class: string };
  action_taken_by: {
    name: string; job_title: string; profile_pic: string | null;
    acted_at: string | null; badge_class: string; status: string;
  } | null;
}
