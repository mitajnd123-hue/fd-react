// ---------------------------------------------------------------------------
// Barrel file — re-exports everything from the split hook files.
// All existing imports of '@/hooks/me-leave/useLeave' continue to work
// without any changes.
// ---------------------------------------------------------------------------

// Shared utilities, constants, and types
export {
  MONTH_LABELS,
  AG_DEFAULT_COL_DEF,
  LEAVE_STATUS_OPTIONS,
  formatDate,
  statusBadgeClass,
  nextAppUrl,
  toYmd,
  daySelectionToPayload,
} from './leaveUtils';
export type { LeaveType, BlockedDate } from './leaveUtils';
export type { DaySelection, DataTableResponse } from './interface/leaveUtilsInterface';

// Bootstrap types
export type {
  LeaveBootstrapData,
  LeaveSummaryData,
  PendingLeave,
  PendingConversion,
  PendingCompOff,
  WeeklyStatsData,
  MonthlyStatsData,
  ConsumedLeaveType,
  ConsumedTypesData,
  ChartSeriesItem,
  FooterSeriesItem,
  LeaveChartData,
  LeaveBalanceCard,
  LeaveBalancesData,
  LeaveBlockedDate,
} from './interface/leaveInterface';

// Bootstrap / dashboard data
export { useLeaveBootstrap, useLeaveTypes, useBlockedDates } from './useLeaveBootstrap';

// Leave request, history, cancel, update
export {
  useSavePartialDay,
  useSaveLeaveRequest,
  useLeaveHistory,
  useCancelLeave,
  useUpdateLeave,
} from './useLeaveRequest';
export type {
  PartialDayPayload,
  LeaveRequestPayload,
  LeaveHistoryParams,
  LeaveHistoryRow,
  CancelLeavePayload,
  UpdateLeavePayload,
} from './interface/leaveRequestInterface';

// Comp-offs
export {
  useCompOffs,
  useSaveCompOffRequest,
  useCancelCompOff,
  useUpdateCompOff,
} from './useCompOffs';
export type {
  CompOffParams,
  CompOffRow,
  CompOffRequestPayload,
  UpdateCompOffPayload,
  CompOffViewDetail,
} from './interface/compOffInterface';

// Conversions
export {
  useLeaveConversions,
  useConversionOptions,
  useConvertPartialLeave,
  useCancelConversion,
} from './useLeaveConversions';
export type {
  LeaveConversionParams,
  LeaveConversionRow,
  ConversionOption,
  ConvertPartialPayload,
  ConversionViewDetail,
} from './interface/leaveConversionInterface';

// Work From Home
export { useWfhRequests, useSaveWfhRequest } from './useWfh';
export type { WfhParams, WfhRow, WfhRequestPayload } from './interface/wfhInterface';

// Leave policies, balance history, leave type policy
export { useLeavePolicies, useLeaveBalanceHistory, useLeaveTypePolicy } from './useLeavePolicies';
export type {
  LeavePolicyItem,
  LeavePoliciesResponse,
  LeaveBalanceHistoryRow,
  LeaveBalanceHistoryResponse,
  LeaveTypePolicyResponse,
} from './interface/leavePolicyInterface';

// Unified request-detail hook + view detail interfaces
export { useRequestViewDetail } from './useRequestDetail';
export type { LeaveViewDetail } from './interface/requestDetailInterface';

