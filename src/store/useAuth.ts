import { create } from 'zustand';
import { supabase, Profile } from '../lib/supabase';
import { Session, User } from '@supabase/supabase-js';

interface AuthStore {
    user: User | null;
    session: Session | null;
    profile: Profile | null;
    loading: boolean;
    init: () => Promise<void>;
    login: (email: string, password: string) => Promise<{ error: string | null }>;
    signup: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
    logout: () => Promise<void>;
    fetchProfile: () => Promise<void>;
    updateProfile: (data: Partial<Profile>) => Promise<{ error: string | null }>;
}

export const useAuth = create<AuthStore>()((set, get) => ({
    user: null,
    session: null,
    profile: null,
    loading: true,

    init: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        set({ session, user: session?.user || null, loading: false });
        if (session) get().fetchProfile();
        supabase.auth.onAuthStateChange((_event, session) => {
            set({ session, user: session?.user || null });
            if (session) get().fetchProfile();
            else set({ profile: null });
        });
    },

    login: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        return { error: null };
    },

    signup: async (email, password, fullName) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
        });
        if (error) return { error: error.message };
        return { error: null };
    },

    logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, session: null, profile: null });
    },

    fetchProfile: async () => {
        const { data } = await supabase.from('profiles').select('*').eq('id', get().user?.id).single();
        if (data) set({ profile: data });
    },

    updateProfile: async (data) => {
        const { error } = await supabase.from('profiles').update({ ...data, updated_at: new Date().toISOString() }).eq('id', get().user?.id);
        if (error) return { error: error.message };
        get().fetchProfile();
        return { error: null };
    },
}));
