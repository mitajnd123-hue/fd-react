
export type Status = | "PRESENT" | "ABSENT" | "WEEK_OFF" | "PAID_LEAVE" | "UNPAID_LEAVE" | "HOLIDAY" | "LEAVE";

export type PunchEntry = {
    inTime: string;
    outTime?: string;
};

export type Row = {
    id: string;
    date: string;
    dateLabel: string;
    status: Status;
    effective?: string;
    gross?: string;
    break?: string;
    hint?: string;
    punches?: PunchEntry[];
};

export type MonthItem = {
    startDate: string;
    endDate: string;
    monthYear: string;
    month: string;
    year: string;
    monthName: string;
};

export type MonthTab = {
    value: string;
    label: string;
    title: string;
};

export type PopoverPos = {
    top: number;
    left: number;
};
