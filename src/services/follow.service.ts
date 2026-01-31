import { getSupabase } from '../lib/supabase';
import type { FollowerRow } from '../types/supabase.types';

function normalizeError(e: any) {
  if (e && e.name === 'AuthRetryableFetchError') return new Error('Network request failed. Check connectivity and Supabase URL.');
  if (e && e.message) return new Error(e.message);
  return new Error(String(e));
}

export async function followUser(followerId: string, followingId: string): Promise<FollowerRow> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('followers')
      .insert({ follower_id: followerId, following_id: followingId })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function unfollowUser(followerId: string, followingId: string): Promise<boolean> {
  try {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('followers')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);

    if (error) throw error;
    return true;
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function getFollowers(userId: string): Promise<string[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('followers')
      .select('follower_id')
      .eq('following_id', userId);

    if (error) throw error;
    return (data || []).map((r: { follower_id: string }) => r.follower_id);
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function getFollowing(userId: string): Promise<string[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('followers')
      .select('following_id')
      .eq('follower_id', userId);

    if (error) throw error;
    return (data || []).map((r: { following_id: string }) => r.following_id);
  } catch (e) {
    throw normalizeError(e);
  }
}
