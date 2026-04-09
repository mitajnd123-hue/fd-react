export interface EmployeeListUser {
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
        key: 'id',
        label: 'No.',
        width: '60px',
    },
    {
        key: 'employee_id',
        label: 'Employee ID',
        width: '120px',
    },
    {
        key: 'fullName',
        label: 'Name',
        width: '200px',
    },
    {
        key: 'gender',
        label: 'Gender',
        width: '100px',
    },
    {
        key: 'join_date',
        label: 'Join Date',
        width: '120px',
    },
    {
        key: 'work_email',
        label: 'Work Email',
        width: '200px',
    },
    {
        key: 'phone',
        label: 'Phone',
        width: '120px',
    },
    {
        key: 'dob',
        label: 'DOB',
        width: '120px',
    },
    {
        key: 'reports_to',
        label: 'Reports To',
        width: '150px',
    },
    {
        key: 'actions',
        label: 'Actions',
        width: '100px',
    },
];
