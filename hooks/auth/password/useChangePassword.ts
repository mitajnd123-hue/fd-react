
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema, ChangePasswordFormData as FormData } from '@/themes/nifty/utils/validation';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { notification_alert } from '@/utils/notifications';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';

export function useChangePassword() {

    const { showLoading, hideLoading } = useLoading();

    const defaultValues: FormData = {
        currentPassword: '',
        newPassword: '',
        retypePassword: '',
    };
    
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<FormData>({
        resolver: zodResolver(changePasswordSchema),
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
        const encryptedPayload = encryptIfEnabled({ 
            currentPassword: data.currentPassword,
            newPassword: data.newPassword,
            retypePassword: data.retypePassword,
        });
        const requestBody = isEncryptionEnabled()
            ? { payload: encryptedPayload }
            : encryptedPayload;
        try {

            const response = await fetchWithAuthGuard(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(requestBody),
            });
            const result = await response.json().catch(() => null);

            if (result && (result.status === 'success' || result.success === true || result.success === 'true')) {
                notification_alert("success", result.message || "Password changed successfully.");
                reset();
                // setError(null);
            } else if (result && (result.error || result.message || result.errors)) {
                let errorMsg = result.error || result.message || 'Change password failed';
                if (!errorMsg && result.errors) {
                    errorMsg = Object.values(result.errors).flat().join(' ');
                }
                notification_alert("danger", errorMsg,);
            } else if (!response.ok) {
                notification_alert("danger", "Request failed");
            } else {
                notification_alert("danger", "Invalid response structure");
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : (typeof err === 'string' ? err : 'An unexpected error occurred');
            notification_alert("danger", errorMessage);
        } finally {
            hideLoading();
        }
    };

    return {
        register,
        handleSubmit: handleSubmit(onSubmit),
        errors,
    };
}