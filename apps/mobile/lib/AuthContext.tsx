import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

export interface CallRep {
  id: string;
  name: string;
  quick_pin: string | null;
  isSuperAdmin?: boolean;
}

interface AuthContextType {
  callRep: CallRep | null;
  isAuthenticated: boolean;
  isPinLocked: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  setPin: (pin: string) => Promise<void>;
  lockSession: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [callRep, setCallRep] = useState<CallRep | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPinLocked, setIsPinLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check session on mount
    const loadSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await fetchCallRep(session.user.id);
        } else {
          setIsAuthenticated(false);
          setCallRep(null);
        }
      } catch (err) {
        console.warn('Session load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadSession();

    // Listen for auth state changes for strict session enforcement
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setCallRep(null);
        setIsAuthenticated(false);
        setIsPinLocked(false);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (!isAuthenticated && session?.user) {
          await fetchCallRep(session.user.id);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isAuthenticated]);

  const fetchCallRep = async (authUserId: string) => {
    try {
      const { data: staffData } = await supabase
        .from('staff_profiles')
        .select('id, full_name, role')
        .eq('id', authUserId)
        .maybeSingle();
        
      const isSuperAdmin = staffData?.role === 'SUPER_ADMIN';

      const { data, error } = await supabase
        .from('call_reps')
        .select('id, name, quick_pin')
        .eq('auth_user_id', authUserId)
        .maybeSingle();
      
      if (error || !data) {
        if (isSuperAdmin && staffData) {
           setCallRep({
             id: authUserId,
             name: staffData.full_name || 'Super Admin',
             quick_pin: null,
             isSuperAdmin: true,
           });
           setIsAuthenticated(true);
           setIsPinLocked(false);
           return;
        }
        throw new Error('Call rep profile not found');
      }

      setCallRep({ ...data, isSuperAdmin });
      setIsAuthenticated(true);

      // If they have a pin set, they are locked until they enter it
      if (data.quick_pin) {
        setIsPinLocked(true);
      } else {
        setIsPinLocked(false);
      }
    } catch (err: any) {
      console.warn('fetchCallRep error:', err);
      // Clean up invalid state
      await supabase.auth.signOut();
      throw new Error(err.message || 'Failed to fetch call rep profile');
    }
  };

  const login = async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
    if (data.user) {
      await fetchCallRep(data.user.id);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCallRep(null);
    setIsAuthenticated(false);
    setIsPinLocked(false);
  };

  const unlockWithPin = async (pin: string) => {
    if (callRep?.quick_pin === pin) {
      setIsPinLocked(false);
      return true;
    }
    return false;
  };

  const setPin = async (pin: string) => {
    if (!callRep) return;
    const { error } = await supabase
      .from('call_reps')
      .update({ quick_pin: pin })
      .eq('id', callRep.id);
    if (error) throw error;
    setCallRep({ ...callRep, quick_pin: pin });
  };
  
  const lockSession = () => {
    if (callRep?.quick_pin) {
       setIsPinLocked(true);
    }
  }

  if (loading) return null;

  return (
    <AuthContext.Provider value={{
      callRep,
      isAuthenticated,
      isPinLocked,
      login,
      logout,
      unlockWithPin,
      setPin,
      lockSession,
      isLoading: loading,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
