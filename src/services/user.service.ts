import { supabase } from '../lib/supabase';

export async function getUsers(limit = 200) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('name', { ascending: true })
    .limit(limit);

  if (error) {
    console.warn('getUsers supabase error', error);
    return [];
  }

  return data || [];
}
