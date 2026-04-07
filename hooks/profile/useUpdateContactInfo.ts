import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactInfoSchema, ContactInfoFormData as FormData } from '@/themes/nifty/utils/validation';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import { ZodError } from 'zod';
import type { ProfileContactInfo, ContactInfoProps } from '@/hooks/profile/interface/userProfileInterface';

const na = (v?: string) => (v === 'N/A' ? '' : v ?? '');

export const normalizeContactInfo = (data: ProfileContactInfo): ProfileContactInfo => ({
    ...data,
    personalEmail: na(data.personalEmail),
    phone: na(data.phone),
    emergencyContact: na(data.emergencyContact),
    streetAddress1: na(data.streetAddress1),
    streetAddress2: na(data.streetAddress2),
    city: na(data.city),
    postalCode: na(data.postalCode),
    country: na(data.country),
    currentAddress: na(data.currentAddress),
});


const defaultValues: FormData = {
    personalEmail: '',
    phone: '',
    emergencyContact: '',
    streetAddress1: '',
    streetAddress2: '',
    city: '',
    postalCode: '',
    countryCode: ''
};

export function useUpdateContactInfo() {
    const { showLoading, hideLoading } = useLoading();

    const {
        handleSubmit,
        formState: { errors }
    } = useForm<FormData>({
        resolver: zodResolver(contactInfoSchema),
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

        const contactDataPayload = {
            emp_work_email: data.personalEmail,
            emp_mobile: data.phone,
            emergencyContact: data.emergencyContact,
            emp_street1: data.streetAddress1,
            emp_street2: data.streetAddress2,
            city_code: data.city,
            emp_zipcode: data.postalCode,
            coun_code: data.countryCode
        };

        const encryptedPayload = encryptIfEnabled(contactDataPayload);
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
                notification_alert('success', result.message || 'Contact information updated successfully.');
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
                notification_alert('danger', 'Invalid response structure');
                return { success: false, error: 'Invalid response structure' };
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : (typeof err === 'string' ? err : 'An unexpected error occurred');
            notification_alert('danger', errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            hideLoading();
        }
    };

    const saveContactInfo = async (data: ProfileContactInfo) => {
        return await onSubmit({
            personalEmail: data.personalEmail,
            phone: data.phone,
            emergencyContact: data.emergencyContact,
            streetAddress1: data.streetAddress1,
            streetAddress2: data.streetAddress2,
            city: data.city,
            postalCode: data.postalCode,
            countryCode: data.countryCode
        } as FormData);
    };

    return {
        handleSubmit: handleSubmit(onSubmit),
        saveContactInfo,
        errors,
    };
}

export function useContactInfoForm({ data, onSaved }: ContactInfoProps) {
    const { saveContactInfo } = useUpdateContactInfo();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<ProfileContactInfo>(() => normalizeContactInfo(data));
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    const handleInputChange = (key: keyof ProfileContactInfo) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData((prev) => ({ ...prev, [key]: event.target.value }));
    };

    const handleEdit = () => {
        setFormData(normalizeContactInfo(data));
        setIsEditing(true);
    };

    const handleCancel = () => {
        setFormData(normalizeContactInfo(data));
        setValidationErrors({});
        setIsEditing(false);
    };

    const hasChanges = () => {
        const original = normalizeContactInfo(data);
        return (
            formData.personalEmail !== original.personalEmail ||
            formData.phone !== original.phone ||
            formData.emergencyContact !== original.emergencyContact ||
            formData.streetAddress1 !== original.streetAddress1 ||
            formData.streetAddress2 !== original.streetAddress2 ||
            formData.city !== original.city ||
            formData.postalCode !== original.postalCode ||
            formData.countryCode !== original.countryCode ||
            formData.currentAddress !== original.currentAddress
        );
    };

    const handleSave = async () => {
        try {
            contactInfoSchema.parse({
                personalEmail: formData.personalEmail || '',
                phone: formData.phone || '',
                emergencyContact: formData.emergencyContact || '',
                streetAddress1: formData.streetAddress1 || '',
                streetAddress2: formData.streetAddress2 || '',
                city: formData.city || '',
                postalCode: formData.postalCode || '',
                countryCode: formData.countryCode || '',
                currentAddress: formData.currentAddress || '',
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
            const result = await saveContactInfo(formData);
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
