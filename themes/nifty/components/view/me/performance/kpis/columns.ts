export interface PerformanceKpis {
    id: number;
    kpi: string;
    weightage: number;
}

export const columns = [
    { field: 'id', headerName: '#', },
    { field: 'kpi', headerName: 'Kpi Name' },
    { field: 'weightage', headerName: 'Weightage%' },
]