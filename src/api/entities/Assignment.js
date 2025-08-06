import { supabase } from '../lib/supabase.js';

export class Assignment {
  static async list(orderBy = 'assigned_date') {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .order(orderBy, { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  static async filter(filters = {}) {
    let query = supabase.from('assignments').select('*');
    
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  static async create(assignmentData) {
    const { data, error } = await supabase
      .from('assignments')
      .insert([assignmentData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, assignmentData) {
    const { data, error } = await supabase
      .from('assignments')
      .update(assignmentData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}