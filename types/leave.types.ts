// ============================================================
// Leave page types  –  pms-nextjs/types/leave.types.ts
// Mirrors the API contracts returned by api\modules\v1\controllers\LeaveController
// ============================================================

// --------------- Pending requests ---------------

export interface PendingLeave {
  id: number;
  from_date: string;
  to_date: string;
  length_days: number;
  length_hours: number;
  leave_type_id: number;
  leave_type_name: string;
  status: number;
  status_label: string;
  created_at: string;
  leave_reason: string | null;
  is_partial: boolean;
  duration_type: number | null;
  duration_type_label: string | null;
  start_time: string | null;
  end_time: string | null;
  type: 'leave';
}

export interface PendingConversion {
  id: number;
  requested_date: string;
  from_leave_type_id: number;
  to_leave_type_id: number;
  from_leave_type_name: string;
  to_leave_type_name: string;
  status: number;
  status_label: string;
  type: 'conversion';
}

export interface PendingCompOff {
  id: number;
  created_at: string;
  from_date: string | null;
  to_date: string | null;
  credit_days: number;
  status: number;
  status_label: string;
  type: 'comp_off';
}

export interface LeaveSummaryData {
  selectedYear: number;
  currentYear: number;
  joinedYear: number;
  pendingCount: number;
  pendingLeaves: PendingLeave[];
  pendingConversions: PendingConversion[];
  pendingCompOffs: PendingCompOff[];
}

// --------------- Stats ---------------

export interface WeeklyStatsData {
  success: boolean;
  data: number[];        // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  categories: string[];  // ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  year: number;
}

export interface MonthlyStatsData {
  success: boolean;
  year: number;
  data: number[]; // 12 values Jan–Dec
}

// --------------- Consumed leave types ---------------

export interface ConsumedLeaveType {
  name: string;
  y: number;
  color: string;
  unitLabelPlural: string;
}

export interface ConsumedTypesData {
  success: boolean;
  year: number;
  data: ConsumedLeaveType[];
}

// --------------- Leave balances ---------------

export interface ChartSeriesItem {
  name: string;
  y: number;
  color: string | null;
}

export interface FooterSeriesItem {
  name: string;
  y: number;
  display: string | number;
  displayText: string;
  color: string | null;
  isInfinite: boolean;
}

export interface LeaveChartData {
  chartType: 'pie' | 'bar' | 'donut' | string;
  series: ChartSeriesItem[];
  footerSeries: FooterSeriesItem[];
  title: string;
  innerSize: number;
  centerText: string;
  showLegend: boolean;
  showTooltip: boolean;
  chartHeight: number;
  chartWidth: number | null;
  showConnectorLines: boolean;
  unitLabelPlural: string;
  order: number;
}

export interface LeaveBalanceCard {
  id: number;
  name: string;
  chartData: LeaveChartData;
}

export interface LeaveBalancesData {
  success: boolean;
  year: number;
  data: LeaveBalanceCard[];
  visibleCount: number;
}

export interface LeaveBootstrapData {
  summary: LeaveSummaryData;
  weeklyStats: Omit<WeeklyStatsData, 'success'>;
  monthlyStats: Omit<MonthlyStatsData, 'success'>;
  consumedTypes: Omit<ConsumedTypesData, 'success'>;
  balances: Omit<LeaveBalancesData, 'success'>;
  leaveTypes: { data: LeaveType[]; year: number };
  blockedDates: LeaveBlockedDate[];
}

// --------------- Leave type (form dropdown) ---------------

export interface LeaveType {
  id: number;
  name: string;
  available: number | null;
  availableText: string;
  isUnpaid: boolean;
}

// --------------- Blocked dates (datepicker) ---------------

export interface LeaveBlockedDate {
  date: string;
  name: string;
  status: string;
}
