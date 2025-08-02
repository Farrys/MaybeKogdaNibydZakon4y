import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, userData: any) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  updateProfile: (data: any) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthProvider = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    console.log('useAuth: Initializing auth state');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('useAuth: Initial session:', session?.user?.id || 'No user');
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('useAuth: Auth state change', { event, userId: session?.user?.id });
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, userData: any) => {
    console.log('useAuth: Attempting sign up for:', email);
    
    // Generate random user data if not provided
    const randomUserData = {
      firstName: userData.firstName || `User${Math.floor(Math.random() * 9999)}`,
      lastName: userData.lastName || `${Math.floor(Math.random() * 9999)}`,
      ...userData
    };
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: randomUserData
      }
    });

    if (!error && data.user) {
      console.log('useAuth: Creating user profile for:', data.user.id);
      // Create user profile
      const { error: profileError } = await supabase.from('users').insert({
        id: data.user.id,
        email: data.user.email!,
        first_name: randomUserData.firstName,
        last_name: randomUserData.lastName,
        role: 'user'
      });
      
      if (profileError) {
        console.error('useAuth: Error creating user profile:', profileError);
      }
    }

    if (error) {
      console.error('useAuth: Sign up error:', error);
    }

    return { data, error };
  };

  const signIn = async (email: string, password: string) => {
    console.log('useAuth: Attempting sign in for:', email);
    const result = await supabase.auth.signInWithPassword({ email, password });
    
    if (result.error) {
      console.error('useAuth: Sign in error:', result.error);
    } else {
      console.log('useAuth: Sign in successful for:', result.data.user?.id);
    }
    
    return result;
  };

  const signOut = async () => {
    console.log('useAuth: Signing out user');
    await supabase.auth.signOut();
  };

  const updateProfile = async (profileData: any) => {
    if (!user) return { error: 'No user logged in' };

    console.log('useAuth: Updating profile for user:', user.id);
    const { data, error } = await supabase
      .from('users')
      .update({
        ...profileData,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (error) {
      console.error('useAuth: Profile update error:', error);
    }

    return { data, error };
  };

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile
  };
};

export { AuthContext };