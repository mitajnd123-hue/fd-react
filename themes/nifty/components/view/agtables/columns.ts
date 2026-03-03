export interface AgTableUser {
  id: number;
  uuid: string;
  fullName: string;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  ip: string;
  macAddress: string;
  website: string;
}

export const columns = [
  {
    field: 'id',
    headerName: 'ID',
    width: 100,
    filter: 'agNumberColumnFilter'
  },
  { field: 'fullName', headerName: 'Full Name', flex: 1, minWidth: 150 },
  { field: 'username', headerName: 'Username', width: 150 },
  {
    field: 'email',
    headerName: 'Email',
    flex: 1,
    minWidth: 200
  },
  { field: 'ip', headerName: 'IP', width: 150 },
  { field: 'macAddress', headerName: 'Mac Address', width: 180 },
  {
    field: 'website',
    headerName: 'Website',
    width: 200
  },
  { field: 'uuid', headerName: 'UUID', width: 280 }
]
