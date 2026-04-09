'use client';
import withQueryProvider from '@/app/providers/withQueryProvider';
import { useTranslations } from 'next-intl';
import Card from '../../../ui-element/Card';
import ConfirmDialog from '../../../ui-element/ConfirmDialog';
import {
    AgTableErrorAlert,
    AgTableGrid,
    AgTablePagination,
    AgTableToolbar,
} from '@/themes/nifty/components/common/ag-grid';
import { useExperienceAgTable } from '@/hooks/profile/experience/useExperienceAgTable';
import { ExperienceAgTablesData } from "@/hooks/profile/interface/userProfileInterface";
import ExperienceForm from './ExperienceForm';

const AgTablesContent: React.FC = () => {

    const t = useTranslations();

    const {
        currentPage,
        pageSize,
        gridRef,
        numberFormatter,
        totalRecords,
        effectiveTotalPages,
        agTableData,
        columnDefs,
        defaultColDef,
        dataLoading,
        dataError,
        onBtnExport,
        resetFilters,
        onFilterChanged,
        onFilterModified,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
        // Form
        showForm,
        isEditing,
        formData,
        formErrors,
        formServerError,
        isMutating,
        handleAddClick,
        handleCancelForm,
        handleFormSubmit,
        handleFormChange,
        // Delete
        showDeleteConfirm,
        deleteTarget,
        isDeleting,
        handleDeleteConfirm,
        handleDeleteCancel,
    } = useExperienceAgTable();

    return (
        <>
            <Card>
                <div className="card-body">

                    <AgTableErrorAlert error={dataError} fallbackMessage="Failed to load data" />

                    {/* Toolbar — only visible when there is data or form is open */}
                    {(showForm || totalRecords > 0) && (
                        <AgTableToolbar
                            pageSize={pageSize}
                            pageSizeLabel={t('table.pageSize')}
                            onPageSizeChange={handlePageSizeChange}
                            onExport={onBtnExport}
                            exportLabel={t('table.export')}
                            onResetFilters={resetFilters}
                            resetFiltersLabel={t('table.resetFilters')}
                            rightSlot={
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={handleAddClick}
                                >
                                    <i className="pli-add fs-6 me-1"></i> {t('profile.menu.job.previousJobExperience.form.addButton')}
                                </button>
                            }
                        />
                    )}

                    {/* Add / Edit Form */}
                    {showForm && (
                        <ExperienceForm
                            isEditing={isEditing}
                            formData={formData}
                            formErrors={formErrors}
                            formServerError={formServerError}
                            isMutating={isMutating}
                            onSubmit={handleFormSubmit}
                            onChange={handleFormChange}
                            onCancel={handleCancelForm}
                        />
                    )}

                    {/* Empty state */}
                    {!dataLoading && !showForm && totalRecords === 0 ? (
                        <div className="text-center py-5">
                            <i className="pli-management fs-1 text-muted opacity-50 d-block mb-3"></i>
                            <p className="fw-semibold mb-1 text-muted">{t('profile.menu.job.previousJobExperience.noExperience')}</p>
                            <p className="text-muted small mb-3">{t('profile.menu.job.previousJobExperience.noExperienceHint')}</p>
                            <button type="button" className="btn btn-primary btn-sm" onClick={handleAddClick}>
                                <i className="pli-add fs-6 me-1"></i>{t('profile.menu.job.previousJobExperience.form.addButton')}
                            </button>
                        </div>
                    ) : (
                        <>
                            <AgTableGrid<ExperienceAgTablesData>
                                gridRef={gridRef}
                                rowData={agTableData}
                                columnDefs={columnDefs}
                                defaultColDef={defaultColDef}
                                isLoading={dataLoading}
                                gridProps={{
                                    pagination: false,
                                    suppressCellFocus: false,
                                    rowSelection: {
                                        mode: 'multiRow',
                                        checkboxes: true,
                                        headerCheckbox: true,
                                    },
                                    enableCellTextSelection: true,
                                    animateRows: true,
                                    suppressPaginationPanel: true,
                                    loading: false,
                                    suppressNoRowsOverlay: true,
                                    onFilterChanged,
                                    onFilterModified,
                                }}
                            />

                            <AgTablePagination
                                currentPage={currentPage}
                                totalPages={effectiveTotalPages}
                                totalRecords={totalRecords}
                                pageSize={pageSize}
                                isLoading={dataLoading}
                                numberFormatter={numberFormatter}
                                labels={{
                                    totalRecords: t('table.totalRecords'),
                                    showing: t('table.showing'),
                                    to: t('table.to'),
                                    previous: t('table.previous'),
                                    next: t('table.next'),
                                }}
                                onPrev={onBtnPrev}
                                onNext={onBtnNext}
                                onGoToPage={onBtnGoToPage}
                            />
                        </>
                    )}

                </div>
            </Card>

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                show={showDeleteConfirm}
                title="Delete Experience"
                confirmText={isDeleting ? 'Deleting...' : 'Delete'}
                cancelText="Cancel"
                confirmButtonClass="btn-danger"
                onClose={handleDeleteCancel}
                onConfirm={handleDeleteConfirm}
            >
                <p className="mb-1">Are you sure you want to delete this experience record?</p>
                {deleteTarget && (
                    <p className="mb-0 text-muted small">
                        <strong>{deleteTarget.eexp_employer}</strong> — {deleteTarget.eexp_jobtit}
                    </p>
                )}
            </ConfirmDialog>
        </>
    );

}

export default withQueryProvider(AgTablesContent);
