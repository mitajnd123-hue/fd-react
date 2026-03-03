import { ColumnDef } from '@tanstack/react-table';

export interface EmployeeAgTableUser {
    id: number;
    employee_id: string;
    emp_number: string;
    fullName: string;
    firstname: string;
    lastname: string;
    middlename: string;
    gender: string;
    join_date: string;
    work_email: string;
    phone: string;
    dob: string;
    reports_to: string;
    email: string;
}

export const columns: ColumnDef<EmployeeAgTableUser>[] = [
    {
        accessorKey: 'id',
        header: 'No.',
        size: 60,
    },
    {
        accessorKey: 'employee_id',
        header: 'Employee ID',
        size: 120,
    },
    {
        accessorKey: 'fullName',
        header: 'Name',
        size: 200,
    },
    {
        accessorKey: 'gender',
        header: 'Gender',
        size: 100,
    },
    {
        accessorKey: 'join_date',
        header: 'Join Date',
        size: 120,
    },
    {
        accessorKey: 'work_email',
        header: 'Work Email',
        size: 200,
    },
    {
        accessorKey: 'phone',
        header: 'Phone',
        size: 120,
    },
    {
        accessorKey: 'dob',
        header: 'DOB',
        size: 120,
    },
    {
        accessorKey: 'reports_to',
        header: 'Reports To',
        size: 150,
    },
];
