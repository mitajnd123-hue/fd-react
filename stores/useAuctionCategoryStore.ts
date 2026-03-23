import { create } from 'zustand';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';

type AuctionCategoryContext = {
  categoryId: number;
};

interface AuctionCategoryStoreState {
  context: AuctionCategoryContext | null;
  isInitialized: boolean;
  initializeContext: () => void;
  setContext: (context: AuctionCategoryContext) => void;
  clearContext: () => void;
}

const STORAGE_KEY = 'auction_category_context';

function saveContext(context: AuctionCategoryContext | null): void {
  if (typeof window === 'undefined') return;

  if (!context) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  const normalized = { categoryId: Number(context.categoryId) };
  const payload = isEncryptionEnabled() ? encryptPayload(normalized) : JSON.stringify(normalized);
  localStorage.setItem(STORAGE_KEY, payload);
}

function loadContext(): AuctionCategoryContext | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = isEncryptionEnabled()
      ? decryptPayload<AuctionCategoryContext>(stored)
      : (JSON.parse(stored) as AuctionCategoryContext);

    const categoryId = Number(parsed?.categoryId);
    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { categoryId };
  } catch {
    return null;
  }
}

export const useAuctionCategoryStore = create<AuctionCategoryStoreState>((set) => ({
  context: null,
  isInitialized: false,
  initializeContext: () => {
    set({ context: loadContext(), isInitialized: true });
  },
  setContext: (context) => {
    saveContext(context);
    set({ context: { categoryId: Number(context.categoryId) } });
  },
  clearContext: () => {
    saveContext(null);
    set({ context: null });
  },
}));
