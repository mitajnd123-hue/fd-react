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
export type { LeaveType, BlockedDate, DaySelection, DataTableResponse } from './leaveUtils';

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
} from './useLeaveRequest';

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
} from './useCompOffs';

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
} from './useLeaveConversions';

// Work From Home
export { useWfhRequests, useSaveWfhRequest } from './useWfh';
export type { WfhParams, WfhRow, WfhRequestPayload } from './useWfh';

// Leave policies, balance history, leave type policy
export { useLeavePolicies, useLeaveBalanceHistory, useLeaveTypePolicy } from './useLeavePolicies';
export type {
  LeavePolicyItem,
  LeavePoliciesResponse,
  LeaveBalanceHistoryRow,
  LeaveBalanceHistoryResponse,
  LeaveTypePolicyResponse,
} from './useLeavePolicies';

// Unified request-detail hook + LeaveViewDetail interface
export { useRequestViewDetail } from './useRequestDetail';
export type { LeaveViewDetail } from './useRequestDetail';
