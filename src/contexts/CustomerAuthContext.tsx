import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

interface CustomerProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  country?: string;
  avatar_url?: string;
  bio?: string;
  date_of_birth?: string;
  notification_preferences?: {
    booking_confirmations: boolean;
    trip_reminders: boolean;
    review_requests: boolean;
    marketing_emails: boolean;
  };
  created_at: string;
  updated_at: string;
}

interface BookingStats {
  total_bookings: number;
  upcoming_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_spent: number;
}

interface CustomerAuthContextType {
  customer: CustomerProfile | null;
  supabaseUser: SupabaseUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  bookingStats: BookingStats | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<CustomerProfile>) => Promise<{ error: Error | null }>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
  refreshBookingStats: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [bookingStats, setBookingStats] = useState<BookingStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Supabase is always configured via utils/supabase/info.tsx

    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        fetchCustomerProfile(session.user.id);
      } else {
        setLoading(false);
      }
    }).catch(() => {
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        fetchCustomerProfile(session.user.id);
      } else {
        setCustomer(null);
        setBookingStats(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchCustomerProfile = async (userId: string) => {
    try {
      // Fetch user profile via backend endpoint (bypasses RLS using service role)
      const supabaseUrl = `https://${projectId}.supabase.co`;
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-f68efdf5/users/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error fetching customer profile:', errorData);
        setCustomer(null);
        setLoading(false);
        return;
      }

      const { data: userData } = await response.json();

      // Only set customer if role is 'customer' (not admin)
      if (userData && userData.role === 'customer') {
        setCustomer(userData);
        
        // Fetch booking stats
        await fetchBookingStats(userId);
      } else {
        setCustomer(null);
      }
    } catch (error) {
      console.error('Error fetching customer profile:', error);
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingStats = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('get_user_booking_stats', { p_user_id: userId });

      if (error) throw error;
      
      if (data && data.length > 0) {
        setBookingStats(data[0]);
      }
    } catch (error) {
      console.error('Error fetching booking stats:', error);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check if user is a customer
      if (data.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (userData?.role === 'administrator') {
          await supabase.auth.signOut();
          return { error: new Error('Please use the admin login page') };
        }

        // Wait for profile to be fetched before returning
        await fetchCustomerProfile(data.user.id);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      // Use production URL for email redirect
      const redirectUrl = `${window.location.origin}/customer/login`;

      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          // Redirect to production URL after email confirmation
          emailRedirectTo: redirectUrl
        }
      });

      if (authError) throw authError;

      // Create customer profile
      if (authData.user) {
        const { error: profileError } = await supabase.from('users').insert({
          id: authData.user.id,
          email,
          full_name: fullName,
          role: 'customer',
          notification_preferences: {
            booking_confirmations: true,
            trip_reminders: true,
            review_requests: true,
            marketing_emails: false
          }
        });

        if (profileError) throw profileError;
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setCustomer(null);
    setSupabaseUser(null);
    setBookingStats(null);
  };

  const updateProfile = async (updates: Partial<CustomerProfile>) => {
    if (!customer) {
      return { error: new Error('No customer logged in') };
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', customer.id);

      if (error) throw error;

      // Refresh profile
      await fetchCustomerProfile(customer.id);

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!supabaseUser) {
      return { error: new Error('No user logged in') };
    }

    try {
      // Verify current password by attempting to sign in
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: supabaseUser.email!,
        password: currentPassword,
      });

      if (verifyError) {
        return { error: new Error('Current password is incorrect') };
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) throw updateError;

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const refreshProfile = async () => {
    if (customer) {
      await fetchCustomerProfile(customer.id);
    }
  };

  const refreshBookingStats = async () => {
    if (customer) {
      await fetchBookingStats(customer.id);
    }
  };

  const value = {
    customer,
    supabaseUser,
    loading,
    isAuthenticated: !!customer,
    bookingStats,
    signIn,
    signUp,
    signOut,
    updateProfile,
    updatePassword,
    refreshProfile,
    refreshBookingStats,
  };

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);
  if (context === undefined) {
    // During hot module reload, context might be temporarily undefined
    // Return safe defaults to prevent crashes during development
    console.warn('useCustomerAuth: Context not available, returning defaults');
    return {
      customer: null,
      supabaseUser: null,
      loading: false,
      isAuthenticated: false,
      bookingStats: null,
      signIn: async () => ({ error: new Error('Context not initialized') }),
      signUp: async () => ({ error: new Error('Context not initialized') }),
      signOut: async () => {},
      updateProfile: async () => ({ error: new Error('Context not initialized') }),
      updatePassword: async () => ({ error: new Error('Context not initialized') }),
      refreshProfile: async () => {},
      refreshBookingStats: async () => {},
    };
  }
  return context;
}