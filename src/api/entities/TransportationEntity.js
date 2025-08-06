import { supabase } from '../lib/supabase.js';

export class TransportationEntity {
  static async list(orderBy = 'route_name') {
    const { data, error } = await supabase
      .from('transportation')
      .select('*')
      .order(orderBy);
    
    if (error) throw error;
    return data || [];
  }

  static async create(transportationData) {
    const { data, error } = await supabase
      .from('transportation')
      .insert([transportationData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, transportationData) {
    const { data, error } = await supabase
      .from('transportation')
      .update(transportationData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('transportation')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}