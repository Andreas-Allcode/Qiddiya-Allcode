import { supabase } from '@/lib/supabase';

// Entity classes with methods your app expects
export const Room = {
  async list(orderBy = 'room_number') {
    const { data, error } = await supabase.from('rooms').select('*');
    if (error) throw error;
    return data || [];
  },
  async create(roomData) {
    const { data, error } = await supabase.from('rooms').insert([roomData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, roomData) {
    const { data, error } = await supabase.from('rooms').update(roomData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('rooms').delete().eq('id', id);
    if (error) throw error;
  }
};

export const Employee = {
  async list(orderBy = 'employee_id') {
    const { data, error } = await supabase.from('employees').select('*');
    if (error) throw error;
    return data || [];
  },
  async create(employeeData) {
    const { data, error } = await supabase.from('employees').insert([employeeData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, employeeData) {
    const { data, error } = await supabase.from('employees').update(employeeData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('employees').delete().eq('id', id);
    if (error) throw error;
  }
};

export const Assignment = {
  async list(orderBy = 'assignment_date') {
    const { data, error } = await supabase.from('assignments').select('*');
    if (error) throw error;
    return data || [];
  },
  async filter(filters = {}) {
    let query = supabase.from('assignments').select('*');
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async create(assignmentData) {
    const { data, error } = await supabase.from('assignments').insert([assignmentData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, assignmentData) {
    const { data, error } = await supabase.from('assignments').update(assignmentData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('assignments').delete().eq('id', id);
    if (error) throw error;
  }
};

export const MaintenanceRequest = {
  async list(orderBy = 'requested_date') {
    const { data, error } = await supabase.from('maintenance_requests').select('*');
    if (error) throw error;
    return data || [];
  },
  async filter(filters = {}) {
    let query = supabase.from('maintenance_requests').select('*');
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async create(requestData) {
    const { data, error } = await supabase.from('maintenance_requests').insert([requestData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, requestData) {
    const { data, error } = await supabase.from('maintenance_requests').update(requestData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('maintenance_requests').delete().eq('id', id);
    if (error) throw error;
  }
};

export const Deduction = {
  async list(orderBy = 'deduction_date') {
    const { data, error } = await supabase.from('deductions').select('*');
    if (error) throw error;
    return data || [];
  },
  async filter(filters = {}) {
    let query = supabase.from('deductions').select('*');
    Object.entries(filters).forEach(([key, value]) => {
      if (key === 'deduction_month') {
        // Skip month filtering since column doesn't exist
        return;
      } else {
        query = query.eq(key, value);
      }
    });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async create(deductionData) {
    const { data, error } = await supabase.from('deductions').insert([deductionData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, deductionData) {
    const { data, error } = await supabase.from('deductions').update(deductionData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('deductions').delete().eq('id', id);
    if (error) throw error;
  },
  async bulkCreate(deductionsArray) {
    const { data, error } = await supabase.from('deductions').insert(deductionsArray).select();
    if (error) throw error;
    return data;
  }
};

export const Meal = {
  async list(orderBy = 'date') {
    const { data, error } = await supabase.from('meals').select('*');
    if (error) throw error;
    return data || [];
  },
  async filter(filters = {}) {
    let query = supabase.from('meals').select('*');
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async create(mealData) {
    const { data, error } = await supabase.from('meals').insert([mealData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, mealData) {
    const { data, error } = await supabase.from('meals').update(mealData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('meals').delete().eq('id', id);
    if (error) throw error;
  }
};

export const TransportationEntity = {
  async list(orderBy = 'route_name') {
    const { data, error } = await supabase.from('transportation').select('*');
    if (error) throw error;
    return data || [];
  },
  async create(transportationData) {
    const { data, error } = await supabase.from('transportation').insert([transportationData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, transportationData) {
    const { data, error } = await supabase.from('transportation').update(transportationData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('transportation').delete().eq('id', id);
    if (error) throw error;
  }
};

// Also export as Transportation for compatibility
export const Transportation = TransportationEntity;

export const TransferRequest = {
  async list(orderBy = 'requested_date') {
    const { data, error } = await supabase.from('transfer_requests').select('*');
    if (error) throw error;
    return data || [];
  },
  async create(requestData) {
    const { data, error } = await supabase.from('transfer_requests').insert([requestData]).select();
    if (error) throw error;
    return data[0];
  },
  async update(id, requestData) {
    const { data, error } = await supabase.from('transfer_requests').update(requestData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('transfer_requests').delete().eq('id', id);
    if (error) throw error;
  }
};

export const User = {
  async me() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!user) return null;
    
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (profileError) throw profileError;
    return { ...user, ...profile };
  },
  async list(orderBy = 'created_at') {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) throw error;
    return data || [];
  },
  async update(id, userData) {
    const { data, error } = await supabase.from('profiles').update(userData).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async updateMyUserData(userData) {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabase.from('profiles').update(userData).eq('id', user.id).select();
    if (error) throw error;
    return data[0];
  },
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
};