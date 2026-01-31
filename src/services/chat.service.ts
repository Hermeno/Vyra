import { getSupabase } from '../lib/supabase';
import type { ChatMessage } from '../types/supabase.types';

function normalizeError(e: any) {
  if (e && e.name === 'AuthRetryableFetchError') return new Error('Network request failed. Check connectivity and Supabase URL.');
  if (e && e.message) return new Error(e.message);
  return new Error(String(e));
}

export async function createChat(participantIds: string[]): Promise<{ id: string } | null> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .insert({ participants: participantIds })
      .select('id')
      .single();

    if (error) throw error;
    return data;
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function sendMessage(chatId: string, senderId: string, text: string): Promise<ChatMessage> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('messages')
      .insert({ chat_id: chatId, sender_id: senderId, content: text })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function getMessages(chatId: string): Promise<ChatMessage[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (e) {
    throw normalizeError(e);
  }
}
