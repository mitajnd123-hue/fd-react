import { create } from 'zustand';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';

type AuctionConfigurationContext = {
  auctionId: number;
};

interface AuctionConfigurationStoreState {
  context: AuctionConfigurationContext | null;
  isInitialized: boolean;
  initializeContext: () => void;
  setContext: (context: AuctionConfigurationContext) => void;
  clearContext: () => void;
}

const STORAGE_KEY = 'auction_configuration_context';

function saveContext(context: AuctionConfigurationContext | null): void {
  if (typeof window === 'undefined') return;

  if (!context) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  const normalized = { auctionId: Number(context.auctionId) };
  const payload = isEncryptionEnabled() ? encryptPayload(normalized) : JSON.stringify(normalized);
  localStorage.setItem(STORAGE_KEY, payload);
}

function loadContext(): AuctionConfigurationContext | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = isEncryptionEnabled()
      ? decryptPayload<AuctionConfigurationContext>(stored)
      : (JSON.parse(stored) as AuctionConfigurationContext);

    const auctionId = Number(parsed?.auctionId);
    if (!Number.isFinite(auctionId) || auctionId <= 0) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { auctionId };
  } catch {
    return null;
  }
}

export const useAuctionConfigurationStore = create<AuctionConfigurationStoreState>((set) => ({
  context: null,
  isInitialized: false,
  initializeContext: () => {
    set({ context: loadContext(), isInitialized: true });
  },
  setContext: (context) => {
    saveContext(context);
    // Also mark as initialized so the edit page doesn't need to call initializeContext()
    set({ context: { auctionId: Number(context.auctionId) }, isInitialized: true });
  },
  clearContext: () => {
    saveContext(null);
    set({ context: null });
  },
}));
