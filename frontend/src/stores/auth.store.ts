import { create } from 'zustand';
import type { AccountInfo } from '@azure/msal-browser';
import { acquirePowerBIAccessToken, getSignedInAccount, signIn, signOut } from '../services/msal';

interface AuthState {
  account: AccountInfo | null;
  isInitializing: boolean;
  init: () => Promise<void>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  getPowerBIAccessToken: () => Promise<string>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  account: null,
  isInitializing: true,

  init: async () => {
    try {
      const account = await getSignedInAccount();
      set({ account, isInitializing: false });
    } catch (error) {
      console.error('Auth init failed:', error);
      set({ account: null, isInitializing: false });
    }
  },

  login: async () => {
    const account = await signIn();
    set({ account });
  },

  logout: async () => {
    const { account } = get();
    if (!account) return;
    await signOut(account);
    set({ account: null });
  },

  getPowerBIAccessToken: async () => {
    const { account } = get();
    if (!account) throw new Error('Not signed in');
    return acquirePowerBIAccessToken(account);
  },
}));

