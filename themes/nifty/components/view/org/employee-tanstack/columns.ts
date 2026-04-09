import { ColumnDef } from '@tanstack/react-table';
import type { EmployeeAgTableUser } from '@/hooks/employee/interface/employeeInterface';

export const getColumns = (t: (key: string) => string): ColumnDef<EmployeeAgTableUser>[] => [
    {
        accessorKey: 'id',
        header: t('followBack.org.employeeTanStackTable.no'),
        size: 60,
    },
    {
        accessorKey: 'employee_id',
        header: t('followBack.org.employeeTanStackTable.employeeId'),
        size: 120,
    },
    {
        accessorKey: 'fullName',
        header: t('followBack.org.employeeTanStackTable.name'),
        size: 200,
    },
    {
        accessorKey: 'gender',
        header: t('followBack.org.employeeTanStackTable.gender'),
        size: 100,
    },
    {
        accessorKey: 'join_date',
        header: t('followBack.org.employeeTanStackTable.joinDate'),
        size: 120,
    },
    {
        accessorKey: 'work_email',
        header: t('followBack.org.employeeTanStackTable.workEmail'),
        size: 200,
    },
    {
        accessorKey: 'phone',
        header: t('followBack.org.employeeTanStackTable.phone'),
        size: 120,
    },
    {
        accessorKey: 'dob',
        header: t('followBack.org.employeeTanStackTable.dob'),
        size: 120,
    },
    {
        accessorKey: 'reports_to',
        header: t('followBack.org.employeeTanStackTable.reportsTo'),
        size: 150,
    },
];
