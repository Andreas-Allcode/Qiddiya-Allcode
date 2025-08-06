import { supabase } from '../lib/supabase.js';

export class Meal {
  static async list(orderBy = 'date') {
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .order(orderBy, { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  static async create(mealData) {
    const { data, error } = await supabase
      .from('meals')
      .insert([mealData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, mealData) {
    const { data, error } = await supabase
      .from('meals')
      .update(mealData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('meals')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}