import { getSupabase } from '../lib/supabase';

// Return public profiles from `profiles` table.
export async function getUsers(limit = 200) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, username, avatar_url, bio, created_at')
      .order('name', { ascending: true })
      .limit(limit);

    if (error) {
      console.warn('getUsers supabase error', error);
      return [];
    }

    return (data || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      username: p.username,
      avatar: p.avatar_url,
      bio: p.bio,
      created_at: p.created_at,
    }));
  } catch (e) {
    console.warn('getUsers unexpected error', e);
    return [];
  }
}
