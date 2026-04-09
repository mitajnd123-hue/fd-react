/** Shared utility functions for EWF hooks. */

import { getAccessToken } from '@/utils/auth';
import { encryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';

// ==================== AUTH HELPERS ====================

/** Builds standard auth headers for EWF API requests. */
export const getEwfHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getAccessToken() || ''}`,
});

// ==================== ENCRYPTION HELPERS ====================

/**
 * Wraps `payload` in `{ payload: encrypted }` when encryption is enabled.
 * Returns the plain payload unchanged when encryption is disabled.
 * Throws when encryption produces a non-string result.
 */
export const buildEwfBody = (payload: unknown): unknown => {
    if (!isEncryptionEnabled()) return payload;
    const encrypted = encryptIfEnabled(payload) as string | object;
    if (typeof encrypted !== 'string') throw new Error('Failed to encrypt EWF payload');
    return { payload: encrypted };
};
