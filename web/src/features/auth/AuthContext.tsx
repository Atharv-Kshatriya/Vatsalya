import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';

export type UserRole = 'volunteer' | 'coordinator' | 'admin';
export type AccountStatus = 'pending' | 'active' | 'disabled';

export interface UserProfile {
  id: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  status: AccountStatus;
  safeguarding_lead: boolean;
  conduct_signed_at?: string | null;
  orientation_done_at?: string | null;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginAsDemo: (role: 'volunteer' | 'coordinator' | 'pending' | 'admin') => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
  loginAsDemo: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const lastActiveRef = useRef<number>(Date.now());

  const loginAsDemo = (role: 'volunteer' | 'coordinator' | 'pending' | 'admin') => {
    let mockProfile: UserProfile;
    let mockEmail: string;

    if (role === 'volunteer') {
      mockEmail = 'volunteer1@demo.example';
      mockProfile = {
        id: 'u0000000-0000-0000-0000-000000000001',
        full_name: 'Savitri (Demo Volunteer)',
        role: 'volunteer',
        status: 'active',
        safeguarding_lead: false,
        conduct_signed_at: new Date().toISOString(),
        orientation_done_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
    } else if (role === 'coordinator') {
      mockEmail = 'coordinator@demo.example';
      mockProfile = {
        id: 'u0000000-0000-0000-0000-000000000002',
        full_name: 'Deepa (Demo Coordinator & Safeguarding Lead)',
        role: 'coordinator',
        status: 'active',
        safeguarding_lead: true,
        conduct_signed_at: new Date().toISOString(),
        orientation_done_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
    } else if (role === 'pending') {
      mockEmail = 'pending@demo.example';
      mockProfile = {
        id: 'u0000000-0000-0000-0000-000000000003',
        full_name: 'Ramesh (Pending Volunteer)',
        role: 'volunteer',
        status: 'pending',
        safeguarding_lead: false,
        created_at: new Date().toISOString(),
      };
    } else {
      mockEmail = 'admin@demo.example';
      mockProfile = {
        id: 'u0000000-0000-0000-0000-000000000004',
        full_name: 'Anand (Demo Admin)',
        role: 'admin',
        status: 'active',
        safeguarding_lead: true,
        created_at: new Date().toISOString(),
      };
    }

    const mockUser: User = {
      id: mockProfile.id,
      email: mockEmail,
      app_metadata: {},
      user_metadata: { full_name: mockProfile.full_name },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    };

    localStorage.setItem('vatsalya_demo_auth', JSON.stringify({ user: mockUser, profile: mockProfile }));
    setUser(mockUser);
    setProfile(mockProfile);
  };

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!error && data) {
        setProfile(data as UserProfile);
      } else {
        // Fallback for demo mock session if no db connection
        setProfile({
          id: userId,
          full_name: 'Demo User',
          role: 'volunteer',
          status: 'active',
          safeguarding_lead: false,
          created_at: new Date().toISOString(),
        });
      }
    } catch {
      // In offline / mock mode fallback
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      setUser(null);
      setSession(null);
      setProfile(null);
      localStorage.removeItem('vatsalya_key');
      localStorage.removeItem('vatsalya_demo_auth');
    }
  };

  useEffect(() => {
    // Check if demo session is stored
    const stored = localStorage.getItem('vatsalya_demo_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setProfile(parsed.profile);
        setLoading(false);
        return;
      } catch {
        // A corrupted saved demo session: ignore it and fall through to Supabase.
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Idle timeout enforcement per Section 10:
  // Coordinators and admins: 30 minutes of inactivity
  // Volunteers: 12 hours of activity
  useEffect(() => {
    const updateActivity = () => {
      lastActiveRef.current = Date.now();
    };

    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('touchstart', updateActivity);

    const interval = setInterval(() => {
      if (!profile) return;
      const elapsedMs = Date.now() - lastActiveRef.current;
      const timeoutLimitMs =
        profile.role === 'coordinator' || profile.role === 'admin'
          ? 30 * 60 * 1000 // 30 minutes
          : 12 * 60 * 60 * 1000; // 12 hours

      if (elapsedMs > timeoutLimitMs) {
        signOut();
      }
    }, 60 * 1000);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('touchstart', updateActivity);
      clearInterval(interval);
    };
  }, [profile]);

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signOut, refreshProfile, loginAsDemo }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- hook lives next to its provider
export const useAuth = () => useContext(AuthContext);
