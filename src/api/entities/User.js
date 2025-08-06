import { supabase } from '../lib/supabase.js';

export class User {
  static async me() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    
    if (!user) return null;
    
    // Get user profile with role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (profileError) throw profileError;
    
    return {
      ...user,
      ...profile
    };
  }

  static async list(orderBy = 'created_at') {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order(orderBy);
    
    if (error) throw error;
    return data || [];
  }

  static async update(id, userData) {
    const { data, error } = await supabase
      .from('profiles')
      .update(userData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }
}