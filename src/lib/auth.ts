import { supabase } from './supabase';
import type { Profile, UserRole } from './supabase';

export interface AuthUser {
  id: string;
  email: string;
  profile?: Profile;
}

export const authService = {
  async signUp(email: string, password: string, displayName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (error) throw error;
    return data;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      id: user.id,
      email: user.email || '',
      profile: profile || undefined,
    };
  },

  async updateProfile(updates: Partial<Profile>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  hasRole(user: AuthUser | null, roles: UserRole[]): boolean {
    return user?.profile?.role ? roles.includes(user.profile.role) : false;
  },

  canAccess(user: AuthUser | null, requiredRole: UserRole): boolean {
    if (!user?.profile?.role) return false;

    const roleHierarchy: Record<UserRole, number> = {
      guest: 0,
      applicant: 1,
      driver: 2,
      staff: 3,
      admin: 4,
    };

    return roleHierarchy[user.profile.role] >= roleHierarchy[requiredRole];
  },
};