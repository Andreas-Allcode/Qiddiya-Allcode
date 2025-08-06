import { supabase } from '../lib/supabase.js';

export class Employee {
  static async list(orderBy = 'employee_id') {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order(orderBy);
    
    if (error) throw error;
    return data || [];
  }

  static async create(employeeData) {
    const { data, error } = await supabase
      .from('employees')
      .insert([employeeData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async update(id, employeeData) {
    const { data, error } = await supabase
      .from('employees')
      .update(employeeData)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async delete(id) {
    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
}