import type { MouseEvent, SyntheticEvent } from 'react';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';

export type SummaryTeamType = 'direct' | 'indirect';

export type TeamSummaryLeave = {
  type: string;
  start: string;
  end: string;
};

export type TeamSummaryEmployee = {
  employee_id?: number | string;
  emp_id?: number | string;
  id?: number | string;
  emp_number?: number | string;
  emp_firstname?: string;
  emp_middle_name?: string;
  emp_lastname?: string;
  name?: string;
  image?: string;
  img?: string;
  gender?: string;
  leave?: string;
  status?: string;
  job_title?: string;
  title?: string;
  department_name?: string;
  department?: string;
  shift?: string;
  shift_name?: string;
  shiftName?: string;
  assigned_shift?: string;
  assignedShift?: string;
  emp_work_email?: string;
  email?: string;
  city_code?: string;
  coun_code?: string;
  location?: string;
  in_time?: string;
  inTime?: string;
  is_on_time?: boolean | null;
  clock_in_time?: string;
  clockInTime?: string;
  delay?: string;
  late_time?: string;
  lateTime?: string;
  emp_mobile?: string;
  phone?: string;
  emp_work_phone?: string;
  work_phone?: string;
  secondary_job_title?: string;
  secondaryJobTitle?: string;
  business_unit_name?: string;
  business_unit?: string;
  leaves?: TeamSummaryLeave[];
};

export type EmployeeClickHandler = (employee: TeamSummaryEmployee, event: MouseEvent<HTMLButtonElement>) => void;

const TEAM_DEFAULT_MALE_AVATAR = `${ASSET_BASE}/img/no-user-male.png`;
const TEAM_DEFAULT_FEMALE_AVATAR = `${ASSET_BASE}/img/no-user-female.jpg`;

function resolveLegacyDefaultAvatar(url: string) {
  const match = url.match(/no-user-(male|female)\.(png|jpe?g)/i);
  if (!match) return null;

  return match[1].toLowerCase() === 'female'
    ? TEAM_DEFAULT_FEMALE_AVATAR
    : TEAM_DEFAULT_MALE_AVATAR;
}

function normalizeAvatarUrl(url: string) {
  const trimmed = url.trim();

  // Convert legacy placeholder URLs from old themes/domains to local theme assets.
  const legacyAvatar = resolveLegacyDefaultAvatar(trimmed);
  if (legacyAvatar) return legacyAvatar;

  return trimmed
    .replace(/\/assets(?=no-user-(male|female)\.(png|jpe?g))/gi, '/assets/')
    .replace(/\/assets(?!\/)/g, '/assets/');
}

export function getMonthStartString(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  return `${year}-${month}-01`;
}

export function getTeamEmployeeName(employee: TeamSummaryEmployee) {
  return [employee.emp_firstname, employee.emp_middle_name, employee.emp_lastname]
    .filter(Boolean)
    .join(' ')
    .trim() || employee.name || '-Not Set-';
}

export function getTeamEmployeeAvatar(employee: TeamSummaryEmployee) {
  const image = employee.image || employee.img;
  if (typeof image === 'string' && image.trim() !== '') {
    return normalizeAvatarUrl(image);
  }

  return getTeamDefaultAvatarByGender(employee.gender);
}

export function getTeamDefaultAvatarByGender(gender?: string) {
  return gender?.toLowerCase() === 'female' ? TEAM_DEFAULT_FEMALE_AVATAR : TEAM_DEFAULT_MALE_AVATAR;
}

export function applyTeamEmployeeAvatarFallback(event: SyntheticEvent<HTMLImageElement>, gender?: string) {
  const target = event.currentTarget;
  if (target.dataset.fallbackApplied === '1') return;
  target.dataset.fallbackApplied = '1';
  target.src = getTeamDefaultAvatarByGender(gender);
}

export function getTeamEmployeeLocation(employee: TeamSummaryEmployee) {
  if (employee.city_code && employee.coun_code) {
    const city = `${employee.city_code}`.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
    return `${city}, ${employee.coun_code}`;
  }

  return employee.location || '-Not Set-';
}

// ─── Shared field accessors ────────────────────────────────────────────────

export function normalizeStatus(raw: string) {
  return raw.trim().toUpperCase().replace(/\s+/g, '_');
}

export function getLeaveDisplay(rawLeave: string, leaveLabelMap: Record<string, string>) {
  const normalized = normalizeStatus(rawLeave);
  return {
    leave: leaveLabelMap[normalized] ?? rawLeave,
    showLeaveBadge: normalized !== '' && normalized !== 'NO_LEAVE',
  };
}

export function getEmployeeDepartment(employee: TeamSummaryEmployee, fallback = '-') {
  return employee.department_name || employee.department || fallback;
}

export function getEmployeeJobTitle(employee: TeamSummaryEmployee, fallback = '-') {
  return employee.job_title || employee.title || fallback;
}

export function getEmployeeEmail(employee: TeamSummaryEmployee, fallback = '-') {
  return employee.emp_work_email || employee.email || fallback;
}

export function getEmployeeClockInTime(employee: TeamSummaryEmployee, fallback = '-') {
  return employee.clock_in_time || employee.clockInTime || employee.in_time || employee.inTime || fallback;
}

export function getEmployeeAssignedShift(employee: TeamSummaryEmployee, fallback = '-') {
  return (
    employee.assigned_shift ||
    employee.assignedShift ||
    employee.shift_name ||
    employee.shiftName ||
    employee.shift ||
    fallback
  );
}

export function getEmployeeDelay(employee: TeamSummaryEmployee, fallback = '-') {
  return employee.delay || employee.late_time || employee.lateTime || fallback;
}