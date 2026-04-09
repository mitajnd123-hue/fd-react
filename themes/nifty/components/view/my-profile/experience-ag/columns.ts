import type { ColDef } from 'ag-grid-community';
import { ExperienceAgTablesData } from '@/hooks/profile/interface/userProfileInterface';

export const getColumns = (t: (key: string) => string): ColDef<ExperienceAgTablesData>[] => [
    {
        field: 'id',
        headerName: t('followBack.org.employeeAgTable.no'),
        width: 60,
        filter: 'agNumberColumnFilter',
    },
    {
        field: 'eexp_seqno',
        headerName: 'Employee Seq No',
        width: 160,
    },
    {
        field: 'eexp_employer',
        headerName: 'Company Name',
        width: 150,
    },
    {
        field: 'eexp_jobtit',
        headerName: 'Job Title',
        width: 160,
    },
    {
        field: 'eexp_from_date',
        headerName: 'Date of Joining',
        width: 190,
    },
    {
        field: 'eexp_to_date',
        headerName: 'Date of Relieving',
        width: 190,
    },
    {
        field: 'eexp_comments',
        headerName: 'Experience Description',
        flex: 1,
        minWidth: 180,
    },
    {
        field: 'actions',
        headerName: 'Action',
        width: 170,
        sortable: false,
        filter: false,
        suppressMovable: true,
    }
];
