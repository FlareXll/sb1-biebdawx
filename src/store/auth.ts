import { create } from 'zustand';
import { authService, type AuthUser } from '../lib/auth';
import { supabase } from '../lib/supabase';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
  updateProfile: (updates: any) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    try {
      set({ loading: true });
      const user = await authService.getCurrentUser();
      set({ user, initialized: true });

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          const user = await authService.getCurrentUser();
          set({ user });
        } else if (event === 'SIGNED_OUT') {
          set({ user: null });
        }
      });
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ user: null, initialized: true });
    } finally {
      set({ loading: false });
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      set({ loading: true });
      await authService.signIn(email, password);
      const user = await authService.getCurrentUser();
      set({ user });
    } catch (error) {
      set({ user: null });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email: string, password: string, displayName: string) => {
    try {
      set({ loading: true });
      await authService.signUp(email, password, displayName);
      const user = await authService.getCurrentUser();
      set({ user });
    } catch (error) {
      set({ user: null });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    try {
      set({ loading: true });
      await authService.signOut();
      set({ user: null });
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      set({ loading: false });
    }
  },

  updateProfile: async (updates: any) => {
    try {
      const updatedProfile = await authService.updateProfile(updates);
      const currentUser = get().user;
      if (currentUser) {
        set({ 
          user: { 
            ...currentUser, 
            profile: updatedProfile 
          } 
        });
      }
    } catch (error) {
      throw error;
    }
  },
}));