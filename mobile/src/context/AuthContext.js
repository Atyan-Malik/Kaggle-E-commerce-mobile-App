import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { supabase } from '../services/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error('❌ GET SESSION ERROR:', error);
          return;
        }

        setSession(session);
      } catch (error) {
        console.error('❌ AUTH INITIALIZATION ERROR:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        console.log('🔐 AUTH STATE CHANGED:', _event);

        setSession(newSession);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

const signUp = async (email, password, fullName) => {
  console.log('🔥 SIGNUP STARTED');

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
      emailRedirectTo: 'kaggle://auth/callback',
    },
  });

  console.log('📦 SIGNUP RESPONSE:', data);
  console.log('👤 USER:', data?.user);
  console.log('🔐 SESSION:', data?.session);
  console.log('❌ ERROR:', error);

  if (error) {
    throw error;
  }

  if (!data?.user) {
    throw new Error('Unable to create account.');
  }

  // With email verification enabled,
  // session will normally be null.
  if (data.session) {
    setSession(data.session);
  }

  return data;
};
  const signIn = async (email, password) => {
    const {
      data,
      error,
    } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw error;
    }

    setSession(data.session);

    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    setSession(null);
  };

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    isAuthenticated: !!session,
    signUp,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return ctx;
}