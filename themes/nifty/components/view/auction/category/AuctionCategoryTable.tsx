'use client';

import React, { useMemo, useRef, useCallback, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '@/themes/nifty/components/ui-element/Card';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { columns } from './columns';
import { useAuctionCategory } from '@/hooks/auction/category/useAuctionCategory';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";


ModuleRegistry.registerModules([AllCommunityModule]);

const AgTablesContent: React.FC = () => {
    const router = useRouter();
    const {
        page,
        pageSize,
        setPage,
        setPageSize,
        selectedYear,
        effectiveSelectedYear,
        setSelectedYear,
        list,
        totalCount,
        years,
        isListLoading,
        routes,
        setCategoryContextById,
    } = useAuctionCategory({ mode: 'list' });

    const agTableData = useMemo(() => list, [list]);
    const totalRecords = totalCount;
    const availableYears = years;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const gridRef = useRef<any>(null);

    const fitColumns = useCallback(() => {
        if (gridRef.current?.api && gridRef.current?.columnApi) {
            gridRef.current.api.sizeColumnsToFit();
        }
    }, []);

    // Fit columns on window resize
    useEffect(() => {
        window.addEventListener('resize', fitColumns);
        return () => window.removeEventListener('resize', fitColumns);
    }, [fitColumns]);

    const onBtnPrev = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    const onBtnNext = () => {
        if (page < totalPages) {
            setPage(page + 1);
        }
    };

    const onBtnGoToPage = (nextPage: number) => {
        setPage(nextPage);
    };

    const ActionRenderer = (params: any) => {
        const row = params?.data;

        const handleViewClick = () => {
            if (!row?.id) return;
            setCategoryContextById(Number(row.id));
            router.push(routes.view);
        };

        const handleUpdateClick = () => {
            if (!row?.id) return;
            setCategoryContextById(Number(row.id));
            router.push(routes.update);
        };

        return (
            <>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-info rounded-1 px-2 py-1 me-2"
                    title="View"
                    onClick={handleViewClick}
                >
                    <i className="pli-eye me-1"></i>View
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-primary rounded-1 px-2 py-1"
                    title="Update"
                    onClick={handleUpdateClick}
                >
                    <i className="pli-pen-5 me-1"></i>Edit
                </button>
            </>
        );
    };

    const fromRecord = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;
    const toRecord = Math.min(page * pageSize, totalRecords);

    const onYearChange = (yearCode: string) => {
        setSelectedYear(yearCode);
        setPage(1);
    };

    const columnDefs = useMemo(
        () => columns.map((col) => {
            if (col.field === 'id') {
                return {
                    ...col,
                    valueGetter: (params: any) => {
                        if (params.node && params.node.rowIndex !== null) {
                                        return (page - 1) * pageSize + params.node.rowIndex + 1;
                        }
                        return null;
                    },
                    sortable: false,
                    filter: false,
                };
            }

            if (col.field === 'action') {
                return { ...col, cellRenderer: ActionRenderer };
            }

            return col;
        }),
        [page, pageSize]
    );

    const defaultColDef = useMemo(
        () => ({
            resizable: true,
            sortable: true,
            filter: false,
            floatingFilter: false,
        }),
        []
    );

    return (
        <>
            <PageHeader
                title="Auction Categories"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'Auction Categories', active: true },
                ]}
            />

            <Card>
                <div className="card-body">
                    <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <p className="mb-0 text-muted">
                            Showing {fromRecord}-{toRecord} of {totalRecords} items.
                        </p>

                        <div className="d-flex align-items-center gap-2">
                            <select
                                className="form-select"
                                value={effectiveSelectedYear}
                                onChange={(e) => onYearChange(e.target.value)}
                            >
                                {availableYears.map((year) => (
                                    <option key={year.year_code} value={year.year_code}>
                                        {year.year}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="form-select"
                                value={String(pageSize)}
                                onChange={(e) => {
                                    setPage(1);
                                    setPageSize(Number(e.target.value));
                                }}
                            >
                                <option value="10">Page Size: 10</option>
                                <option value="25">Page Size: 25</option>
                                <option value="50">Page Size: 50</option>
                                <option value="100">Page Size: 100</option>
                            </select>

                            <Link className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} href={routes.create}>
                                Create Category
                            </Link>
                        </div>
                    </div>

                    <div
                        style={{ height: 540, width: '100%', position: 'relative' }}
                        className="ag-theme-quartz auction-config-grid"
                        // className={isDarkMode ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'}
                    >
                        {isListLoading && (
                            <div className={`position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center pe-none z-2 bg-white bg-opacity-75 rounded-2`}>
                                <BallSpinLoading />
                            </div>
                        )}
                        <div className="w-100 h-100">
                            <AgGridReact
                                ref={gridRef}
                                theme="legacy"
                                rowData={agTableData}
                                columnDefs={columnDefs as any}
                                defaultColDef={defaultColDef}
                                onGridReady={fitColumns}
                                onFirstDataRendered={fitColumns}
                                pagination={false}
                                suppressCellFocus={false}
                                enableCellTextSelection={true}
                                animateRows={true}
                                suppressPaginationPanel={true}
                                loading={false}
                                suppressNoRowsOverlay={true}
                            />
                        </div>
                    </div>

                    <nav className="mt-4" aria-label="Table navigation">
                        <ul className="pagination mb-0 justify-content-end">
                            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={onBtnPrev} disabled={page === 1 || isListLoading}>
                                    Previous
                                </button>
                            </li>

                            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                                <li key={pageNumber} className={`page-item ${page === pageNumber ? 'active' : ''}`}>
                                    <button className="page-link" onClick={() => onBtnGoToPage(pageNumber)} disabled={isListLoading}>
                                        {pageNumber}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={onBtnNext} disabled={page === totalPages || isListLoading}>
                                    Next
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            </Card>
        </>
    );
};

const AuctionCategoryTable: React.FC = () => {
    return <AgTablesContent />;
};

export default AuctionCategoryTable;
