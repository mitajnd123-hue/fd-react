import { create } from 'zustand';
import { useEffect } from 'react';
import { User } from '@/types/auth.types';
import { encryptIfEnabled, decryptIfEnabled, isEncryptionEnabled } from '@/utils/enAndDecUtils';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';

interface UserState {
  user: User | null;
  isInitialized: boolean;
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  clearUser: () => void;
  initializeUser: () => void;
}

const USER_KEY = 'user';

function isClient() {
  return typeof window !== 'undefined';
}

function sanitizeUser(user: User): User {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    has_lock_pin: user.has_lock_pin,
    emp_number: user.emp_number,
    role: user.role,
    employee: user.employee,
    roles: user.roles,
  };
}

function saveUserToStorage(user: User | null): void {
  if (typeof window === 'undefined') return;

  try {
    if (user) {
      const sanitized = sanitizeUser(user);
      // Always JSON.stringify first
      const stringified = JSON.stringify(sanitized);
      // Encrypt only if enabled
      const encrypted = isEncryptionEnabled() ? encryptPayload(stringified) : stringified;
      localStorage.setItem(USER_KEY, encrypted);
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch (error) {
    console.error('Failed to save user to localStorage:', error);
  }
}

function loadUserFromStorage(): User | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored) return null;

    // Decrypt if enabled
    const decrypted = isEncryptionEnabled() ? decryptPayload<string>(stored) : stored;
    // Parse back to object
    const parsed = JSON.parse(decrypted);
    return parsed as User;
  } catch (error) {
    console.error('Failed to load user:', error);
    return null;
  }
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isInitialized: false,

  initializeUser: () => {
    const user = loadUserFromStorage();
    set({ user, isInitialized: true });
  },

  setUser: (user) => {
    // ✅ Always store plain object in Zustand
    saveUserToStorage(user); // encryption handled here
    set({ user });
  },

  updateUser: (updates) => {
    const currentUser = get().user;
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...updates };
    saveUserToStorage(updatedUser);
    set({ user: updatedUser });
  },

  clearUser: () => {
    saveUserToStorage(null);
    set({ user: null });
  },
}));

export function useCurrentUser() {
  const { user, isInitialized, initializeUser } = useUserStore();
  useEffect(() => {
    if (!isInitialized && typeof window !== 'undefined') {
      initializeUser();
    }
  }, [isInitialized, initializeUser]);

  return user;
}