import { supabase } from '../lib/supabase.js';

export class Room {
  static async list(orderBy = 'room_number') {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order(orderBy);
    
    if (error) throw error;
    return data || [];
  }

  static async create(roomData) {
    const { data, error } = await supabase
      .from('rooms')
      .insert([roomData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, roomData) {
    const { data, error } = await supabase
      .from('rooms')
      .update(roomData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}