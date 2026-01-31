import { supabase } from '../lib/supabase';
import type { FollowerRow } from '../types/supabase.types';

export async function followUser(followerId: string, followingId: string): Promise<FollowerRow> {
  const { data, error } = await supabase
    .from<FollowerRow>('followers')
    .insert({ follower_id: followerId, following_id: followingId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function unfollowUser(followerId: string, followingId: string): Promise<boolean> {
  const { error } = await supabase
    .from('followers')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId);

  if (error) throw error;
  return true;
}

export async function getFollowers(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from<{ follower_id: string }>('followers')
    .select('follower_id')
    .eq('following_id', userId);

  if (error) throw error;
  return (data || []).map((r: { follower_id: string }) => r.follower_id);
}

export async function getFollowing(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from<{ following_id: string }>('followers')
    .select('following_id')
    .eq('follower_id', userId);

  if (error) throw error;
  return (data || []).map((r: { following_id: string }) => r.following_id);
}
