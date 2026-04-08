export interface CustomPunchFormState {
    punchType: "in" | "out";
    date: string;
    time: string;
    message: string;
    isPending: boolean;
}

export type CustomPunchPayload = {
    punchType: "in" | "out";
    date: string;
    time: string;
};
