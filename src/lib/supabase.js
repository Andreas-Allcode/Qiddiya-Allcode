import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://rzndkxzsvjqydykbjrvk.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ6bmRreHpzdmpxeWR5a2JqcnZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNDM0MTYsImV4cCI6MjA2OTkxOTQxNn0.SgKkXokZZta_AQUd7vTlR0wmpWNR6-kw6K7Cax6nu5s'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)