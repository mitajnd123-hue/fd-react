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

export const columns = [
    { field: 'id', headerName: '#', },
    { field: 'review_date', headerName: 'Review Month' },
    { field: 'manager_name', headerName: 'Reviewer' },
    { field: 'approver_name', headerName: 'Approver' },
    { field: 'overall_score', headerName: 'Score' },
    { field: 'actions', headerName: 'Actions' },
]