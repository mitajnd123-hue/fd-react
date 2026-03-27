import { create } from 'zustand';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';

type PerformanceReviewContext = {
  reviewId: number;
};

interface PerformanceReviewStoreState {
  context: PerformanceReviewContext | null;
  isInitialized: boolean;
  initializeContext: () => void;
  setContext: (context: PerformanceReviewContext) => void;
  clearContext: () => void;
}

const STORAGE_KEY = 'performance_review_context';

function saveContext(context: PerformanceReviewContext | null): void {
  if (typeof window === 'undefined') return;

  if (!context) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  const normalized = { reviewId: Number(context.reviewId) };
  const payload = isEncryptionEnabled() ? encryptPayload(normalized) : JSON.stringify(normalized);
  localStorage.setItem(STORAGE_KEY, payload);
}

function loadContext(): PerformanceReviewContext | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = isEncryptionEnabled()
      ? decryptPayload<PerformanceReviewContext>(stored)
      : (JSON.parse(stored) as PerformanceReviewContext);

    const reviewId = Number(parsed?.reviewId);
    if (!Number.isFinite(reviewId) || reviewId <= 0) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { reviewId };
  } catch {
    return null;
  }
}

export const usePerformanceReviewStore = create<PerformanceReviewStoreState>((set) => ({
  context: null,
  isInitialized: false,
  initializeContext: () => {
    set({ context: loadContext(), isInitialized: true });
  },
  setContext: (context) => {
    saveContext(context);
    set({ context: { reviewId: Number(context.reviewId) }, isInitialized: true });
  },
  clearContext: () => {
    saveContext(null);
    set({ context: null });
  },
}));