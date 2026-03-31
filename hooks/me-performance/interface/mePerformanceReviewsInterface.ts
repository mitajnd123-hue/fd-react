export interface MePerformanceReviewPoint {
  id: number | string;
  review_id: number | string;
  kpi_id: number | string;
  kpi_name: string | null;
  weightage: number | string | null;
  score: number | string | null;
  score_description: string | null;
  actual_score: number | string | null;
  remarks: string | null;
}

export interface MePerformanceReviewDetail {
  review_date: string;
  total_actual_score: number;
  late_arrival: number;
  present_days: number;
  points: MePerformanceReviewPoint[];
}

export interface PerformanceReviews {
    id: number;
    review_id?: number | string;
    employee_id?: number | string;
    review_date: string;
    manager_name: string;
    approver_name: string;
    overall_score: number | null;
    status?: string;
    actions: string;
}

export interface PerformanceKpis {
    id: number;
    kpi: string;
    weightage: number;
}
