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

export const columns = [
  {
    field: 'id',
    headerName: 'No.',
    width: 60,
    filter: 'agNumberColumnFilter',
  },
  {
    field: 'employee_id',
    headerName: 'Employee ID',
    width: 120,
  },
  {
    field: 'fullName',
    headerName: 'Name',
    flex: 2,
    minWidth: 200,

  },
  { field: 'gender', headerName: 'Gender', width: 100 },
  { field: 'join_date', headerName: 'Join Date', width: 120 },
  { field: 'work_email', headerName: 'Work Email', flex: 2, minWidth: 200 },
  { field: 'phone', headerName: 'Phone', width: 120 },
  { field: 'dob', headerName: 'DOB', width: 120 },
  { field: 'reports_to', headerName: 'Reports To', flex: 1, minWidth: 150 },
  // {
  //   headerName: 'Actions',
  //   field: 'actions',
  //   width: 80,
  //   sortable: false,
  //   filter: false,
  //   pinned: 'right',
  //   cellRenderer: 'ActionRenderer' // We will define this in the component
  // }
]
