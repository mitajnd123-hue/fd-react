/**
 * Shared utilities for employee data transformation across attendance and summary modules.
 * Eliminates duplication of extractEmployee, toEmployeeList, and unwrapDataEnvelope logic.
 */

export type AttendanceEmployee = {
  id: string;
  name: string;
};

/**
 * Extract employee id and name from various data shapes
 */
export const extractEmployee = (item: unknown): AttendanceEmployee | null => {
  if (!item || typeof item !== 'object') return null;

  const row = item as Record<string, unknown>;
  const id = String(row.employee_id ?? row.id ?? '').trim();
  const name = String(row.employee_name ?? row.name ?? '').trim();
  if (!id || !name) return null;

  return { id, name };
};

/**
 * Convert payload (array or object) to employee list
 */
export const toEmployeeList = (payload: unknown): AttendanceEmployee[] => {
  if (Array.isArray(payload)) {
    return payload.map(extractEmployee).filter((employee): employee is AttendanceEmployee => employee !== null);
  }

  if (!payload || typeof payload !== 'object') return [];

  const entries = Object.entries(payload as Record<string, unknown>);
  const result: AttendanceEmployee[] = [];

  for (const [key, value] of entries) {
    const keyText = String(key).trim();
    if ((typeof value === 'string' || typeof value === 'number') && /^\d+$/.test(keyText)) {
      const name = String(value).trim();
      if (keyText && name) result.push({ id: keyText, name });
      continue;
    }

    const employee = extractEmployee(value);
    if (employee) result.push(employee);
  }

  return result;
};

/**
 * Unwrap nested data envelopes with max depth to prevent infinite loops
 */
export const unwrapDataEnvelope = (input: unknown, maxDepth = 4): unknown => {
  let current: unknown = input;
  let depth = maxDepth;

  while (depth > 0 && current && typeof current === 'object') {
    const rec = current as Record<string, unknown>;
    if (typeof rec.data === 'undefined') break;
    current = rec.data;
    depth -= 1;
  }

  return current;
};
