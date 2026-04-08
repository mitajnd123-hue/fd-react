// Leave View Detail interface for the request detail hook

export interface LeaveViewDetail {
  employee: { name: string; job_title: string; department: string; location: string; profile_pic: string | null };
  leave: {
    id: number; leave_type_id: number; leave_type: string; from_date: string; to_date: string;
    requested_on: string; leave_reason: string; total_days: number; total_hours: number;
    has_partial: boolean; duration_type: number; length_hours: number;
    details: Array<{ date: string; duration_label: string; length_days: number; length_hours: number; duration_type?: number; start_time?: string | null; end_time?: string | null }>;
  };
  status: { code: number; label: string; badge_class: string };
  approval_chain: Array<{ name: string; role: string; status: string; acted_at: string | null; picture_url: string | null }>;
  latest_comment: string | null;
  latest_comment_by: string | null;
}
