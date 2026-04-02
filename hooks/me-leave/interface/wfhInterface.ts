// Work From Home interfaces for the leave module

export interface WfhParams {
  draw?: number;
  start?: number;
  length?: number;
  year?: number;
  status?: number[];
  'search[value]'?: string;
}

export interface WfhRow {
  requested_on: string;
  wfh_start_date: string;
  wfh_end_date: string;
  reason: string;
  status_label: string;
  status_class: string;
}

export interface WfhRequestPayload {
  wfh_start_date: string;
  wfh_end_date: string;
  reason: string;
}
