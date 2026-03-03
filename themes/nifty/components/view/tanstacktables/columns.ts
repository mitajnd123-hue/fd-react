'use client';

import React from 'react';
import { ColumnDef } from '@tanstack/react-table';

export interface TanStackTableUser {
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

export const columns: ColumnDef<TanStackTableUser>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      React.createElement('input', {
        type: 'checkbox',
        checked: table.getIsAllRowsSelected(),
        onChange: table.getToggleAllRowsSelectedHandler(),
        className: 'form-check-input',
      }),
    cell: ({ row }) =>
      React.createElement('input', {
        type: 'checkbox',
        checked: row.getIsSelected(),
        onChange: row.getToggleSelectedHandler(),
        className: 'form-check-input',
      }),
    size: 50,
  },
  {
    accessorKey: 'id',
    header: 'ID',
    size: 100,
  },
  {
    accessorKey: 'fullName',
    header: 'Full Name',
    size: 200,
  },
  {
    accessorKey: 'username',
    header: 'Username',
    size: 150,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 250,
    cell: (info) =>
      React.createElement(
        'a',
        {
          href: `mailto:${info.getValue()}`,
          className: 'text-primary',
        },
        info.getValue() as string
      ),
  },
  {
    accessorKey: 'ip',
    header: 'IP',
    size: 150,
  },
  {
    accessorKey: 'macAddress',
    header: 'Mac Address',
    size: 180,
  },
  {
    accessorKey: 'website',
    header: 'Website',
    size: 200,
    cell: (info) =>
      React.createElement(
        'a',
        {
          href: `https://${info.getValue()}`,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'text-info',
        },
        info.getValue() as string
      ),
  },
  {
    accessorKey: 'uuid',
    header: 'UUID',
    size: 280,
  },
];