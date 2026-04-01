export type DropdownOption = {
  value: string;
  label: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const DATE_FIELD_NAMES = new Set([
  "dob",
  "joiningDate",
  "lastAppraisalDate",
  "nextAppraisalDate",
]);

const ARRAY_OPTION_VALUE_KEYS = [
  "id",
  "code",
  "value",
  "key",
  "job_title_code",
  "jobTitleCode",
  "job_title",
  "jobTitle",
  "job_category_code",
  "jobCategoryCode",
  "jobcategory_code",
  "jobcategoryCode",
  "job_category",
  "jobCategory",
  "jobcategory",
  "work_station_code",
  "workStationCode",
  "workstation_code",
  "workstationCode",
  "provin_code",
  "provin_id",
  "province_code",
  "state_code",
  "state_id",
  "province_id",
  "coun_code",
  "country_code",
  "nation_code",
  "nationality_code",
  "state",
  "province",
  "name",
] as const;

const ARRAY_OPTION_LABEL_KEYS = [
  "name",
  "title",
  "label",
  "job_title",
  "jobTitle",
  "job_category_name",
  "jobCategoryName",
  "jobcategory_name",
  "jobcategoryName",
  "job_category",
  "jobCategory",
  "jobcategory",
  "work_station_name",
  "workStationName",
  "workstation_name",
  "workstationName",
  "provin_name",
  "province_name",
  "province",
  "state_name",
  "state",
  "country_name",
  "nationality_name",
  "value",
  "code",
  "id",
] as const;

const OBJECT_OPTION_VALUE_KEYS = [
  "id",
  "code",
  "job_category_code",
  "jobCategoryCode",
  "jobcategory_code",
  "jobcategoryCode",
  "job_category",
  "jobCategory",
  "jobcategory",
  "work_station_code",
  "workStationCode",
  "workstation_code",
  "workstationCode",
  "provin_code",
  "provin_id",
  "province_code",
  "state_code",
  "state_id",
  "province_id",
  "coun_code",
  "country_code",
  "nation_code",
  "nationality_code",
  "state",
  "province",
] as const;

const OBJECT_OPTION_LABEL_KEYS = [
  "name",
  "title",
  "label",
  "job_category_name",
  "jobCategoryName",
  "jobcategory_name",
  "jobcategoryName",
  "job_category",
  "jobCategory",
  "jobcategory",
  "work_station_name",
  "workStationName",
  "workstation_name",
  "workstationName",
  "provin_name",
  "province_name",
  "province",
  "state_name",
  "state",
  "country_name",
  "nationality_name",
  "value",
  "code",
] as const;

type EmployeeFormLike = {
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail?: string;
  mobileNumber?: string;
  joiningDate: string;
  dob?: string;
  lastAppraisalDate?: string;
  nextAppraisalDate?: string;
  status?: string;
};

type ValidationOptions = {
  requireWorkEmail?: boolean;
  requireMobileNumber?: boolean;
  requireStatus?: boolean;
};

export const normalizePhone = (value: string) => value.replace(/\D/g, "").slice(0, 10);

export const normalizeDateInput = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (isoDatePattern.test(trimmed)) return trimmed;

  const digits = trimmed.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

export const normalizeDateForForm = (value: string) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split("/");
    return `${year}-${month}-${day}`;
  }
  if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    const [day, month, year] = value.split("-");
    return `${year}-${month}-${day}`;
  }
  return value;
};

const isValidDateDDMMYYYY = (value: string) => {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const isValidDateISO = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const isValidDateValue = (value: string) => isValidDateISO(value) || isValidDateDDMMYYYY(value);

export const normalizeEmployeeInputValue = (name: string, value: string) => {
  if (name === "mobileNumber") {
    return normalizePhone(value);
  }

  if (DATE_FIELD_NAMES.has(name)) {
    return normalizeDateInput(value);
  }

  return value;
};

const getFirstText = (
  record: Record<string, unknown>,
  keys: readonly string[],
  fallback = ""
) => {
  for (const key of keys) {
    const raw = record[key];
    if (raw === null || raw === undefined) continue;
    const text = String(raw).trim();
    if (text) return text;
  }

  return String(fallback).trim();
};

const toPrimitiveOption = (item: string | number): DropdownOption | null => {
  const value = String(item).trim();
  return value ? { value, label: value } : null;
};

const toRecordOption = (
  record: Record<string, unknown>,
  valueKeys: readonly string[],
  labelKeys: readonly string[],
  fallback = ""
): DropdownOption | null => {
  const value = getFirstText(record, valueKeys, fallback);
  const label = getFirstText(record, labelKeys, fallback);

  if (!value && !label) return null;
  return { value: value || label, label: label || value };
};

export const normalizeOptions = (list: unknown): DropdownOption[] => {
  if (!list) return [];

  if (Array.isArray(list)) {
    return list
      .map((item) => {
        if (item === null || item === undefined) return null;

        if (typeof item === "string" || typeof item === "number") {
          return toPrimitiveOption(item);
        }

        if (typeof item === "object") {
          const record = item as Record<string, unknown>;
          return toRecordOption(record, ARRAY_OPTION_VALUE_KEYS, ARRAY_OPTION_LABEL_KEYS);
        }

        return null;
      })
      .filter((option): option is DropdownOption => Boolean(option?.value));
  }

  if (typeof list === "object") {
    return Object.entries(list as Record<string, unknown>)
      .map(([key, value]) => {
        if (value === null || value === undefined) return null;

        if (typeof value === "object") {
          const record = value as Record<string, unknown>;
          return toRecordOption(record, OBJECT_OPTION_VALUE_KEYS, OBJECT_OPTION_LABEL_KEYS, key);
        }

        const optionValue = String(key ?? "").trim();
        const optionLabel = String(value).trim();
        if (!optionValue && !optionLabel) return null;
        return {
          value: optionValue || optionLabel,
          label: optionLabel || optionValue,
        };
      })
      .filter((option): option is DropdownOption => Boolean(option?.value));
  }

  return [];
};

const normalizeSelectValue = (value: unknown) => {
  if (value === null || value === undefined) return "";
  return String(value);
};

const normalizeMatchText = (value: string) =>
  value.toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();

export const resolveSelectValue = (value: unknown, options: DropdownOption[]) => {
  const normalizedValue = normalizeSelectValue(value).trim();
  if (!normalizedValue) return "";

  const directMatch = options.find((option) => option.value === normalizedValue);
  if (directMatch) return directMatch.value;

  const valueKey = normalizeMatchText(normalizedValue);
  const labelMatch = options.find((option) => normalizeMatchText(option.label) === valueKey);
  if (labelMatch) return labelMatch.value;

  const numericValue = Number(normalizedValue);
  if (Number.isFinite(numericValue)) {
    const numericMatch = options.find((option) => {
      const optionNumeric = Number(option.value);
      return Number.isFinite(optionNumeric) && optionNumeric === numericValue;
    });
    if (numericMatch) return numericMatch.value;
  }

  const partialMatch = options.find((option) => {
    const optionLabelKey = normalizeMatchText(option.label);
    const optionValueKey = normalizeMatchText(option.value);
    return (
      (optionLabelKey && (optionLabelKey.includes(valueKey) || valueKey.includes(optionLabelKey))) ||
      (optionValueKey && (optionValueKey.includes(valueKey) || valueKey.includes(optionValueKey)))
    );
  });

  return partialMatch ? partialMatch.value : normalizedValue;
};

export const validateEmployeeFormData = (
  formData: EmployeeFormLike,
  options: ValidationOptions = {}
): Record<string, string> => {
  const errors: Record<string, string> = {};

  if (!formData.employeeCode.trim()) {
    errors.employeeCode = "Employee code is required";
  }

  if (!formData.firstName.trim()) {
    errors.firstName = "First name is required";
  }

  if (!formData.lastName.trim()) {
    errors.lastName = "Last name is required";
  }

  const workEmail = formData.workEmail || "";
  if (options.requireWorkEmail && !workEmail.trim()) {
    errors.workEmail = "Work email is required";
  } else if (workEmail.trim() && !emailPattern.test(workEmail)) {
    errors.workEmail = "Invalid email format";
  }

  const mobileNumber = formData.mobileNumber || "";
  if (options.requireMobileNumber && !mobileNumber.trim()) {
    errors.mobileNumber = "Mobile number is required";
  } else if (mobileNumber && normalizePhone(mobileNumber).length !== 10) {
    errors.mobileNumber = "Mobile number must be 10 digits";
  }

  if (!formData.joiningDate) {
    errors.joiningDate = "Joining date is required";
  } else if (!isValidDateValue(formData.joiningDate)) {
    errors.joiningDate = "Joining date must be a valid date";
  }

  const optionalDateFields: Array<{ key: keyof EmployeeFormLike; label: string }> = [
    { key: "dob", label: "Date of birth" },
    { key: "lastAppraisalDate", label: "Last appraisal date" },
    { key: "nextAppraisalDate", label: "Next appraisal date" },
  ];

  optionalDateFields.forEach(({ key, label }) => {
    const value = formData[key];
    if (typeof value === "string" && value && !isValidDateValue(value)) {
      errors[key] = `${label} must be a valid date`;
    }
  });

  if (options.requireStatus && (!formData.status || !["active", "inactive"].includes(formData.status))) {
    errors.status = "Status must be active or inactive";
  }

  return errors;
};

export const mapApiFieldErrors = (error: unknown): { submitError: string; fieldErrors: Record<string, string> } => {
  const err = error as Error & { errors?: Record<string, string[]> };
  const fieldErrors: Record<string, string> = {};

  if (err.errors) {
    Object.entries(err.errors).forEach(([key, messages]) => {
      fieldErrors[key] = messages?.[0] || "Invalid value";
    });
  }

  return {
    submitError: err.message || "Request failed",
    fieldErrors,
  };
};
