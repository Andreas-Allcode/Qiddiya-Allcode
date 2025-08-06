import { supabase } from '../lib/supabase.js';

export class Deduction {
  static async list(orderBy = 'deduction_date') {
    const { data, error } = await supabase
      .from('deductions')
      .select('*')
      .order(orderBy, { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  static async create(deductionData) {
    const { data, error } = await supabase
      .from('deductions')
      .insert([deductionData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, deductionData) {
    const { data, error } = await supabase
      .from('deductions')
      .update(deductionData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('deductions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}