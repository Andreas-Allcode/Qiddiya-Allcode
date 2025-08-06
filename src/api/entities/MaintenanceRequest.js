import { supabase } from '../lib/supabase.js';

export class MaintenanceRequest {
  static async list(orderBy = 'requested_date') {
    const { data, error } = await supabase
      .from('maintenance_requests')
      .select('*')
      .order(orderBy, { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  static async create(requestData) {
    const { data, error } = await supabase
      .from('maintenance_requests')
      .insert([requestData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, requestData) {
    const { data, error } = await supabase
      .from('maintenance_requests')
      .update(requestData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('maintenance_requests')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}