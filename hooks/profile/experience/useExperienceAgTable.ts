import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColDef, ICellRendererParams, ValueGetterParams } from 'ag-grid-community';
import { useTranslations } from 'next-intl';

import { useExperience } from '@/hooks/profile/experience/useExperience';
import {
    useCreateExperience,
    useUpdateExperience,
    useDeleteExperience,
    ExperienceFormPayload,
    ExperienceDeletePayload,
} from '@/hooks/profile/experience/useExperienceMutations';

import {
    createDefaultColDef,
    useAgTableController,
} from '@/themes/nifty/components/common/ag-grid';

import { getColumns } from '@/themes/nifty/components/view/my-profile/experience-ag/columns';
import type { ExperienceAgTablesData } from '@/hooks/profile/interface/userProfileInterface';

const emptyForm: ExperienceFormPayload = {
    eexp_employer: '',
    eexp_jobtit: '',
    eexp_from_date: '',
    eexp_to_date: '',
    eexp_comments: '',
};

export const useExperienceAgTable = () => {
    const [totalRecordsForController, setTotalRecordsForController] = useState(0);
    const t = useTranslations();

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<ExperienceFormPayload>(emptyForm);
    const [formErrors, setFormErrors] = useState<Partial<Record<keyof ExperienceFormPayload, string>>>({});
    const [formServerError, setFormServerError] = useState<string | null>(null);

    // Delete confirmation state
    const [deleteTarget, setDeleteTarget] = useState<ExperienceAgTablesData | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const {
        currentPage,
        pageSize,
        totalPages,
        gridRef,
        numberFormatter,
        csvDateStamp,
        resetFilters,
        exportCsv,
        onFilterChanged,
        onFilterModified,
        onBtnPrev,
        onBtnNext,
        onBtnGoToPage,
        handlePageSizeChange,
    } = useAgTableController<ExperienceAgTablesData>({
        initialPageSize: 100,
        minTotalPages: 1,
        totalRecords: totalRecordsForController,
    });

    const { data, isLoading: dataLoading, error: dataError } = useExperience(currentPage, pageSize);
    const agTableData = data?.employees || [];
    const totalRecords = data?.totalCount || 0;
    const effectiveTotalPages = totalPages;

    useEffect(() => {
        setTotalRecordsForController(totalRecords);
    }, [totalRecords]);

    const createMutation = useCreateExperience();
    const updateMutation = useUpdateExperience();
    const deleteMutation = useDeleteExperience();

    const onBtnExport = useCallback(() => {
        exportCsv({ fileName: `experience_ag_${csvDateStamp}.csv` });
    }, [csvDateStamp, exportCsv]);

    // Form handlers
    const handleAddClick = useCallback(() => {
        setFormData(emptyForm);
        setFormErrors({});
        setFormServerError(null);
        setIsEditing(false);
        setShowForm(true);
    }, []);

    const handleEditClick = useCallback((row: ExperienceAgTablesData) => {
        setFormData({
            eexp_seqno: row.eexp_seqno ? Number(row.eexp_seqno) : undefined,
            eexp_employer: row.eexp_employer || '',
            eexp_jobtit: row.eexp_jobtit || '',
            eexp_from_date: row.eexp_from_date || '',
            eexp_to_date: row.eexp_to_date || '',
            eexp_comments: row.eexp_comments || '',
        });
        setFormErrors({});
        setFormServerError(null);
        setIsEditing(true);
        setShowForm(true);
    }, []);

    const handleCancelForm = useCallback(() => {
        setShowForm(false);
        setFormData(emptyForm);
        setFormErrors({});
        setFormServerError(null);
        setIsEditing(false);
    }, []);

    const validateForm = (data: ExperienceFormPayload) => {
        const errors: Partial<Record<keyof ExperienceFormPayload, string>> = {};
        if (!data.eexp_employer.trim()) errors.eexp_employer = 'Company Name is required.';
        if (!data.eexp_jobtit.trim()) errors.eexp_jobtit = 'Job Title is required.';
        if (!data.eexp_from_date) errors.eexp_from_date = 'Date of Joining is required.';
        if (!data.eexp_to_date) errors.eexp_to_date = 'Date of Relieving is required.';
        if (data.eexp_from_date && data.eexp_to_date && data.eexp_to_date < data.eexp_from_date) {
            errors.eexp_to_date = 'Date of Relieving cannot be before Date of Joining.';
        }
        return errors;
    };

    const handleFormSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        setFormServerError(null);
        const errors = validateForm(formData);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setFormErrors({});
        try {
            if (isEditing) {
                await updateMutation.mutateAsync(formData);
            } else {
                await createMutation.mutateAsync(formData);
            }
            handleCancelForm();
        } catch (err: any) {
            setFormServerError(err?.message || 'An error occurred. Please try again.');
        }
    }, [formData, isEditing, updateMutation, createMutation, handleCancelForm]);

    const handleFormChange = useCallback((field: keyof ExperienceFormPayload, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }, []);

    // Delete handlers
    const handleDeleteClick = useCallback((row: ExperienceAgTablesData) => {
        setDeleteTarget(row);
        setShowDeleteConfirm(true);
    }, []);

    const handleDeleteConfirm = useCallback(async () => {
        if (!deleteTarget?.eexp_seqno) return;
        try {
            await deleteMutation.mutateAsync({ eexp_seqno: Number(deleteTarget.eexp_seqno) } as ExperienceDeletePayload);
        } finally {
            setShowDeleteConfirm(false);
            setDeleteTarget(null);
        }
    }, [deleteTarget, deleteMutation]);

    const handleDeleteCancel = useCallback(() => {
        setShowDeleteConfirm(false);
        setDeleteTarget(null);
    }, []);

    const columnDefs = useMemo<ColDef<ExperienceAgTablesData>[]>(() => {
        return getColumns(t).map((col) => {
            if (col.field === 'id') {
                return {
                    ...col,
                    valueGetter: (params: ValueGetterParams<ExperienceAgTablesData>) => {
                        if (params.node && params.node.rowIndex !== null) {
                            return (currentPage - 1) * pageSize + params.node.rowIndex + 1;
                        }
                        return null;
                    },
                    sortable: false,
                    filter: false,
                };
            }
            if (col.field === 'eexp_seqno') {
                return {
                    ...col,
                    cellRenderer: (params: ICellRendererParams<ExperienceAgTablesData>) =>
                        React.createElement(
                            'a',
                            { href: `mailto:${params.value}`, className: 'text-primary text-decoration-none' },
                            params.value
                        ),
                };
            }
            if (col.field === 'eexp_from_date' || col.field === 'eexp_to_date') {
                return {
                    ...col,
                    valueFormatter: (params: any) => {
                        if (!params.value) return '';
                        const date = new Date(params.value);
                        return date.toISOString().split('T')[0];
                    },
                };
            }
            if (col.field === 'actions') {
                return {
                    ...col,
                    cellRenderer: (params: ICellRendererParams<ExperienceAgTablesData>) => {
                        if (!params.data) return null;
                        const row = params.data;
                        return React.createElement(
                            React.Fragment,
                            null,
                            React.createElement(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-sm btn-outline-primary rounded-1 px-2 py-1 me-2',
                                    title: 'Edit',
                                    onClick: () => handleEditClick(row),
                                },
                                React.createElement('i', { className: 'pli-pencil me-1' }),
                                'Edit'
                            ),
                            React.createElement(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-sm btn-outline-danger rounded-1 px-2 py-1',
                                    title: 'Delete',
                                    onClick: () => handleDeleteClick(row),
                                },
                                React.createElement('i', { className: 'pli-trash me-1' }),
                                'Delete'
                            )
                        );
                    },
                };
            }
            return col;
        });
    }, [currentPage, pageSize, t, handleEditClick, handleDeleteClick]);

    const defaultColDef = useMemo(() => createDefaultColDef(), []);

    const isMutating = createMutation.isPending || updateMutation.isPending;

    return {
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
        isDeleting: deleteMutation.isPending,
        handleDeleteConfirm,
        handleDeleteCancel,
    };
}
