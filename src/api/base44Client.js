import { supabase } from '@/lib/supabase';

// Simple API client using Supabase
export const apiClient = {
  // Get current user
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },
  
  // Database operations
  from: (table) => supabase.from(table),
  
  // Storage operations
  storage: supabase.storage
};

// For backward compatibility
export const base44 = apiClient;
