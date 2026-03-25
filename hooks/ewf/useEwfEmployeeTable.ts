import React, { useEffect, useMemo, useState } from 'react';
import type { ColDef, ICellRendererParams, ValueFormatterParams, ValueGetterParams } from 'ag-grid-community';

export type OptInRow = {
  id: number;
  empNumber: string;
  employee: string;
  month: string;
  totalContribution: number;
  profitShare: number;
  contributionPercent: number;
  status: 'APPROVED' | 'PENDING';
  approvedBy: string;
};

export type OptOutRow = {
  id: number;
  empNumber: string;
  employee: string;
  month: string;
  totalContribution: number;
  refundContribution: number;
  refundPercent: number;
  retainedAmount: number;
  optOutDate: string;
  optOutStatus: 'APPROVED' | 'PENDING';
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const optInRows: OptInRow[] = [
  { id: 1, empNumber: 'NU1001', employee: 'Aarav Patel', month: '2025-09-01', totalContribution: 32000, profitShare: 2840, contributionPercent: 2.21, status: 'APPROVED', approvedBy: 'Mehul Shah' },
  { id: 2, empNumber: 'NU1027', employee: 'Diya Mehta', month: '2025-10-01', totalContribution: 27500, profitShare: 2440, contributionPercent: 1.90, status: 'APPROVED', approvedBy: 'Mehul Shah' },
  { id: 3, empNumber: 'NU1072', employee: 'Ishan Trivedi', month: '2025-11-01', totalContribution: 41000, profitShare: 3645, contributionPercent: 2.83, status: 'PENDING', approvedBy: '-' },
  { id: 4, empNumber: 'NU1103', employee: 'Kavya Joshi', month: '2025-12-01', totalContribution: 36000, profitShare: 3200, contributionPercent: 2.49, status: 'APPROVED', approvedBy: 'Mehul Shah' },
  { id: 5, empNumber: 'NU1139', employee: 'Rohan Vyas', month: '2026-01-01', totalContribution: 29500, profitShare: 2622, contributionPercent: 2.04, status: 'APPROVED', approvedBy: 'Mehul Shah' },
];

const optOutRows: OptOutRow[] = [
  { id: 101, empNumber: 'NU0892', employee: 'Nidhi Parmar', month: '2025-07-01', totalContribution: 16500, refundContribution: 15800, refundPercent: 95.76, retainedAmount: 700, optOutDate: '2025-08-12', optOutStatus: 'APPROVED' },
  // { id: 102, empNumber: 'NU0910', employee: 'Parth Desai', month: '2025-08-01', totalContribution: 22000, refundContribution: 20900, refundPercent: 95.00, retainedAmount: 1100, optOutDate: '2025-09-04', optOutStatus: 'PENDING' },
  // { id: 103, empNumber: 'NU0944', employee: 'Sneha Rana', month: '2025-09-01', totalContribution: 18500, refundContribution: 17700, refundPercent: 95.68, retainedAmount: 800, optOutDate: '2025-10-09', optOutStatus: 'APPROVED' },
];

const formatMonth = (value: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return dateFormatter.format(parsed);
};

export const useEwfEmployeeTable = () => {
  const [activeTab, setActiveTab] = useState<'optIn' | 'optOut'>('optIn');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const totalOptInContribution = useMemo(
    () => optInRows.filter((row) => row.status === 'APPROVED').reduce((sum, row) => sum + row.totalContribution, 0),
    []
  );

  const totalFundProfit = useMemo(
    () => optInRows.filter((row) => row.status === 'APPROVED').reduce((sum, row) => sum + row.profitShare, 0),
    []
  );

  const optInColumnDefs = useMemo<ColDef<OptInRow>[]>(
    () => [
      { headerName: 'EMP #', field: 'empNumber', minWidth: 110 },
      { headerName: 'Employee', field: 'employee', minWidth: 180 },
      {
        headerName: 'Month',
        field: 'month',
        minWidth: 130,
        valueFormatter: (params: ValueFormatterParams<OptInRow>) => formatMonth(String(params.value ?? '')),
      },
      {
        headerName: 'Total Contribution',
        field: 'totalContribution',
        minWidth: 180,
        cellClass: 'text-success fw-bold',
        valueFormatter: (params: ValueFormatterParams<OptInRow>) => currencyFormatter.format(Number(params.value ?? 0)),
      },
      {
        headerName: 'Profit Share / %',
        minWidth: 210,
        valueGetter: (params: ValueGetterParams<OptInRow>) => {
          if (!params.data) return '';
          return `${currencyFormatter.format(params.data.profitShare)} | ${params.data.contributionPercent.toFixed(2)}%`;
        },
      },
      {
        headerName: 'Status',
        field: 'status',
        minWidth: 130,
        cellRenderer: (params: ICellRendererParams<OptInRow>) => {
          const isApproved = params.value === 'APPROVED';
          const className = isApproved ? 'badge bg-success' : 'badge bg-warning text-dark';
          return React.createElement('span', { className }, String(params.value ?? ''));
        },
      },
      { headerName: 'Approved By', field: 'approvedBy', minWidth: 150 },
    ],
    []
  );

  const optOutColumnDefs = useMemo<ColDef<OptOutRow>[]>(
    () => [
      { headerName: 'EMP #', field: 'empNumber', minWidth: 110 },
      { headerName: 'Employee', field: 'employee', minWidth: 180 },
      {
        headerName: 'Month',
        field: 'month',
        minWidth: 130,
        valueFormatter: (params: ValueFormatterParams<OptOutRow>) => formatMonth(String(params.value ?? '')),
      },
      {
        headerName: 'Total Contribution',
        field: 'totalContribution',
        minWidth: 180,
        valueFormatter: (params: ValueFormatterParams<OptOutRow>) => currencyFormatter.format(Number(params.value ?? 0)),
      },
      {
        headerName: 'Refund Contribution',
        field: 'refundContribution',
        minWidth: 180,
        cellClass: 'text-success fw-bold',
        valueFormatter: (params: ValueFormatterParams<OptOutRow>) => currencyFormatter.format(Number(params.value ?? 0)),
      },
      {
        headerName: 'Refund % / Difference',
        minWidth: 210,
        valueGetter: (params: ValueGetterParams<OptOutRow>) => {
          if (!params.data) return '';
          return `${params.data.refundPercent.toFixed(2)}% | ${currencyFormatter.format(params.data.retainedAmount)} retained`;
        },
      },
      {
        headerName: 'Opt-Out Date',
        field: 'optOutDate',
        minWidth: 140,
        valueFormatter: (params: ValueFormatterParams<OptOutRow>) => {
          const parsed = new Date(String(params.value ?? ''));
          if (Number.isNaN(parsed.getTime())) return String(params.value ?? '');
          return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed);
        },
      },
      {
        headerName: 'Status',
        field: 'optOutStatus',
        minWidth: 130,
        cellRenderer: (params: ICellRendererParams<OptOutRow>) => {
          const isApproved = params.value === 'APPROVED';
          const className = isApproved ? 'badge bg-success' : 'badge bg-warning text-dark';
          return React.createElement('span', { className }, String(params.value ?? ''));
        },
      },
    ],
    []
  );

  const defaultColDef = useMemo(
    () => ({
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      flex: 1,
      minWidth: 120,
    }),
    []
  );

  const isOptInActive = activeTab === 'optIn';
  const totalRecords = isOptInActive ? optInRows.length : optOutRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * pageSize;

  const pagedOptInRows = useMemo(
    () => optInRows.slice(pageStart, pageStart + pageSize),
    [pageStart, pageSize]
  );

  const pagedOptOutRows = useMemo(
    () => optOutRows.slice(pageStart, pageStart + pageSize),
    [pageStart, pageSize]
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const onTabChange = (tab: 'optIn' | 'optOut') => {
    setCurrentPage(1);
    setActiveTab(tab);
  };

  const onPageSizeChange = (nextPageSize: number) => {
    setCurrentPage(1);
    setPageSize(nextPageSize);
  };

  const onBtnPrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
  const onBtnNext = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  const onBtnGoToPage = (page: number) => setCurrentPage(page);

  const gridProps = useMemo(
    () => ({
      pagination: false,
      suppressCellFocus: false,
      enableCellTextSelection: true,
      animateRows: true,
      suppressPaginationPanel: true,
      loading: false,
      suppressNoRowsOverlay: true,
    }),
    []
  );

  return {
    activeTab,
    onTabChange,
    pageSize,
    onPageSizeChange,
    safeCurrentPage,
    totalPages,
    totalRecords,
    onBtnPrev,
    onBtnNext,
    onBtnGoToPage,
    pagedOptInRows,
    pagedOptOutRows,
    gridProps,
    optInRows,
    optOutRows,
    totalOptInContribution,
    totalFundProfit,
    currencyFormatter,
    optInColumnDefs,
    optOutColumnDefs,
    defaultColDef,
  };
};
