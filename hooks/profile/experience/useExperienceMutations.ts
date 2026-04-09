import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { getAccessToken } from "@/utils/auth";
import { fetchWithAuthGuard } from "@/utils/httpClient";
import { encryptIfEnabled, isEncryptionEnabled, decryptIfEnabled } from "@/utils/enAndDecUtils";
import { notification_alert } from "@/utils/notifications";

export interface ExperienceFormPayload {
    eexp_seqno?: number;
    eexp_employer: string;
    eexp_jobtit: string;
    eexp_from_date: string;
    eexp_to_date: string;
    eexp_comments?: string;
}

export interface ExperienceDeletePayload {
    eexp_seqno: number;
}

const getHeaders = () => {
    const token = getAccessToken() || '';
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
};

const buildRequestBody = (data: unknown) => {
    const encryptedPayload = encryptIfEnabled(data);
    return isEncryptionEnabled()
        ? { payload: encryptedPayload }
        : encryptedPayload;
};

const handleExperienceResponse = async (response: Response, successMessage: string) => {
    const result = await response.json().catch(() => null);

    if (result && (result.status === 'success' || result.success === true || result.success === 'true')) {
        notification_alert('success', result.message || successMessage);
        return { success: true, data: decryptIfEnabled(result.data) };
    }

    if (result && (result.error || result.message || result.errors)) {
        let errorMsg = result.error || result.message || 'Operation failed';
        if (!errorMsg && result.errors) {
            errorMsg = Object.values<string[]>(result.errors).flat().join(' ');
        }
        notification_alert('danger', errorMsg);
        return { success: false, error: errorMsg };
    }

    if (!response.ok) {
        notification_alert('danger', 'Request failed');
        return { success: false, error: 'Request failed' };
    }

    throw new Error('Invalid response structure');
};

// ─── Create ──────────────────────────────────────────────────────────────────

const createExperienceRequest = async (data: ExperienceFormPayload) => {
    const requestBody = buildRequestBody(data);
    const response = await fetchWithAuthGuard(API_ENDPOINTS.USER.EXPERIENCE_CREATE, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(requestBody),
    });
    return handleExperienceResponse(response, 'Experience created successfully.');
};

export const useCreateExperience = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: ExperienceFormPayload) => createExperienceRequest(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['experience-list'] });
        },
        onError: (err: unknown) => {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred';
            notification_alert('danger', message);
        },
    });
};

// ─── Update ──────────────────────────────────────────────────────────────────

const updateExperienceRequest = async (data: ExperienceFormPayload) => {
    const requestBody = buildRequestBody(data);
    const response = await fetchWithAuthGuard(API_ENDPOINTS.USER.EXPERIENCE_UPDATE, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(requestBody),
    });
    return handleExperienceResponse(response, 'Experience updated successfully.');
};

export const useUpdateExperience = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: ExperienceFormPayload) => updateExperienceRequest(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['experience-list'] });
        },
        onError: (err: unknown) => {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred';
            notification_alert('danger', message);
        },
    });
};

// ─── Delete ──────────────────────────────────────────────────────────────────

const deleteExperienceRequest = async (data: ExperienceDeletePayload) => {
    const requestBody = buildRequestBody(data);
    const response = await fetchWithAuthGuard(API_ENDPOINTS.USER.EXPERIENCE_DELETE, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(requestBody),
    });
    return handleExperienceResponse(response, 'Experience deleted successfully.');
};

export const useDeleteExperience = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: ExperienceDeletePayload) => deleteExperienceRequest(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['experience-list'] });
        },
        onError: (err: unknown) => {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred';
            notification_alert('danger', message);
        },
    });
};


