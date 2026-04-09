// Shared utility types used across multiple leave hooks

export type DaySelection = 'full' | 'first' | 'second';

export interface DataTableResponse<T> {
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: T[];
}
