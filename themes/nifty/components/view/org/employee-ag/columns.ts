import type { ColDef } from 'ag-grid-community';
import type { EmployeeAgTableUser } from '@/hooks/employee/interface/employeeInterface';

export const getColumns = (t: (key: string) => string): ColDef<EmployeeAgTableUser>[] => [
  {
    field: 'id',
    headerName: t('followBack.org.employeeAgTable.no'),
    width: 60,
    filter: 'agNumberColumnFilter',
  },
  {
    field: 'employee_id',
    headerName: t('followBack.org.employeeAgTable.employeeId'),
    width: 120,
  },
  {
    field: 'fullName',
    headerName: t('followBack.org.employeeAgTable.name'),
    flex: 2,
    minWidth: 200,
  },
  { field: 'gender', headerName: t('followBack.org.employeeAgTable.gender'), width: 100 },
  { field: 'join_date', headerName: t('followBack.org.employeeAgTable.joinDate'), width: 120 },
  { field: 'work_email', headerName: t('followBack.org.employeeAgTable.workEmail'), flex: 2, minWidth: 200 },
  { field: 'phone', headerName: t('followBack.org.employeeAgTable.phone'), width: 120 },
  { field: 'dob', headerName: t('followBack.org.employeeAgTable.dob'), width: 120 },
  { field: 'reports_to', headerName: t('followBack.org.employeeAgTable.reportsTo'), flex: 1, minWidth: 150 },
  // {
  //   headerName: 'Actions',
  //   field: 'actions',
  //   width: 80,
  //   sortable: false,
  //   filter: false,
  //   pinned: 'right',
  //   cellRenderer: 'ActionRenderer' // We will define this in the component
  // }
];
