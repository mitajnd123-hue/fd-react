import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personalInfoSchema, PersonalInfoFormData as FormData } from '@/themes/nifty/utils/validation';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { ZodError } from 'zod';
import type { ProfilePersonalInfo, PersonalInfoProps } from '@/hooks/profile/interface/userProfileInterface';

export const genderOptions = [
    { value: '1', label: 'Male' },
    { value: '2', label: 'Female' },
    { value: '3', label: 'Other' },
];

export const maritalOptions = [
    { value: 'Single', label: 'Single' },
    { value: 'Married', label: 'Married' },
];

export const getGenderLabel = (value: string) =>
    genderOptions.find((o) => o.value === value)?.label || value || 'N/A';

const normalizeGenderValue = (value: string) => {
    if (value === '1' || value.toLowerCase() === 'male') return '1';
    if (value === '2' || value.toLowerCase() === 'female') return '2';
    if (value === '3' || value.toLowerCase() === 'other') return '3';
    return value;
};

export const normalizePersonalInfo = (data: ProfilePersonalInfo): ProfilePersonalInfo => ({
    ...data,
    gender: normalizeGenderValue(data.gender),
    dateOfBirth: data.dateOfBirth === 'N/A' ? '' : data.dateOfBirth,
    countryCode: data.countryCode === 'N/A' ? '' : data.countryCode,
});

const defaultValues: FormData = {
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    maritalStatus: '',
    countryCode: '',
};

export function useUpdatePersonalInfo() {
    const { showLoading, hideLoading } = useLoading();

    const {
        handleSubmit,
        formState: { errors }
    } = useForm<FormData>({
        resolver: zodResolver(personalInfoSchema),
        defaultValues,
    });

    const getHeaders = () => {
        const token = getAccessToken() || '';
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const onSubmit = async (data: FormData) => {
        showLoading();

        const personalInfoPayload = {
            emp_firstname: data.firstName,
            emp_middle_name: data.middleName,
            emp_lastname: data.lastName,
            emp_birthday: data.dateOfBirth,
            emp_gender: data.gender,
            emp_marital_status: data.maritalStatus,
            coun_code: data.countryCode,
        };

        const encryptedPayload = encryptIfEnabled(personalInfoPayload);
        const requestBody = isEncryptionEnabled()
            ? { payload: encryptedPayload }
            : encryptedPayload;

        try {
            const response = await fetchWithAuthGuard(API_ENDPOINTS.USER.EDIT_PRIMARY_DETAILS, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(requestBody),
            });

            const result = await response.json().catch(() => null);

            if (result && (result.status === 'success' || result.success === true || result.success === 'true')) {
                notification_alert('success', result.message || 'Personal information updated successfully.');
                return { success: true, data: result };
            } else if (result && (result.error || result.message || result.errors)) {
                let errorMsg = result.error || result.message || 'Update failed';
                if (!errorMsg && result.errors) {
                    errorMsg = Object.values(result.errors).flat().join(' ');
                }
                notification_alert('danger', errorMsg);
                return { success: false, error: errorMsg };
            } else if (!response.ok) {
                notification_alert('danger', 'Request failed');
                return { success: false, error: 'Request failed' };
            } else {
                const error = 'Invalid response structure';
                throw new Error(error);
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : (typeof err === 'string' ? err : 'An unexpected error occurred');
            notification_alert('danger', errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            hideLoading();
        }
    };

    const savePersonalInfo = async (data: ProfilePersonalInfo) => {
        return await onSubmit({
            firstName: data.firstName,
            middleName: data.middleName,
            lastName: data.lastName,
            dateOfBirth: data.dateOfBirth,
            gender: data.gender,
            maritalStatus: data.maritalStatus,
            countryCode: data.countryCode
        } as FormData);
    };

    return {
        handleSubmit: handleSubmit(onSubmit),
        savePersonalInfo,
        errors,
    };
}

export function usePersonalInfoForm({ data, onSaved }: PersonalInfoProps) {
    const { savePersonalInfo } = useUpdatePersonalInfo();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<ProfilePersonalInfo>(() => normalizePersonalInfo(data));
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    const handleInputChange = (key: keyof ProfilePersonalInfo) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData((prev) => ({ ...prev, [key]: event.target.value }));
    };

    const handleEdit = () => {
        setFormData({ ...normalizePersonalInfo(data) });
        setIsEditing(true);
    };

    const handleCancel = () => {
        setFormData(normalizePersonalInfo(data));
        setValidationErrors({});
        setIsEditing(false);
    };

    const hasChanges = () => {
        const original = normalizePersonalInfo(data);
        return (
            formData.firstName !== original.firstName ||
            formData.middleName !== original.middleName ||
            formData.lastName !== original.lastName ||
            formData.dateOfBirth !== original.dateOfBirth ||
            formData.gender !== original.gender ||
            formData.maritalStatus !== original.maritalStatus ||
            formData.countryCode !== original.countryCode
        );
    };

    const handleSave = async () => {
        try {
            personalInfoSchema.parse({
                firstName: formData.firstName || '',
                middleName: formData.middleName || '',
                lastName: formData.lastName || '',
                dateOfBirth: formData.dateOfBirth || '',
                gender: formData.gender || '',
                maritalStatus: formData.maritalStatus || '',
                countryCode: formData.countryCode || '',
            });
            setValidationErrors({});
        } catch (err) {
            if (err instanceof ZodError) {
                const errors: Record<string, string> = {};
                err.issues.forEach((e) => { errors[e.path[0] as string] = e.message; });
                setValidationErrors(errors);
                return;
            }
        }

        if (!hasChanges()) {
            setIsEditing(false);
            return;
        }

        setIsSaving(true);
        try {
            const result = await savePersonalInfo(formData);
            if (result.success) {
                setIsEditing(false);
                onSaved?.();
            }
        } finally {
            setIsSaving(false);
        }
    };

    return {
        isEditing,
        isSaving,
        formData,
        validationErrors,
        setFormData,
        handleInputChange,
        handleEdit,
        handleCancel,
        handleSave,
    };
}
