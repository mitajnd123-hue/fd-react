import { create } from 'zustand';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';

type LoanDetailContext = {
    loanId: number;
};

interface LoanDetailStoreState {
    context: LoanDetailContext | null;
    isInitialized: boolean;
    initializeContext: () => void;
    setContext: (context: LoanDetailContext) => void;
    clearContext: () => void;
}

const STORAGE_KEY = 'ewf_loan_detail_context';

function saveContext(context: LoanDetailContext | null): void {
    if (typeof window === 'undefined') return;

    if (!context) {
        localStorage.removeItem(STORAGE_KEY);
        return;
    }

    const normalized = { loanId: Number(context.loanId) };
    const payload = isEncryptionEnabled() ? encryptPayload(normalized) : JSON.stringify(normalized);
    localStorage.setItem(STORAGE_KEY, payload);
}

function loadContext(): LoanDetailContext | null {
    if (typeof window === 'undefined') return null;

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return null;

        const parsed = isEncryptionEnabled()
            ? decryptPayload<LoanDetailContext>(stored)
            : (JSON.parse(stored) as LoanDetailContext);

        const loanId = Number(parsed?.loanId);
        if (!Number.isFinite(loanId) || loanId <= 0) {
            localStorage.removeItem(STORAGE_KEY);
            return null;
        }

        return { loanId };
    } catch {
        return null;
    }
}

export const useLoanDetailStore = create<LoanDetailStoreState>((set) => ({
    context: null,
    isInitialized: false,
    initializeContext: () => {
        set({ context: loadContext(), isInitialized: true });
    },
    setContext: (context) => {
        saveContext(context);
        set({ context: { loanId: Number(context.loanId) }, isInitialized: true });
    },
    clearContext: () => {
        saveContext(null);
        set({ context: null });
    },
}));
