import { supabase } from '../lib/supabase';
import type { ChatMessage } from '../types/supabase.types';

export async function createChat(participantIds: string[]): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from('chats')
    .insert({ participants: participantIds })
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function sendMessage(chatId: string, senderId: string, text: string): Promise<ChatMessage> {
  const { data, error } = await supabase
    .from<ChatMessage>('messages')
    .insert({ chat_id: chatId, sender_id: senderId, content: text })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMessages(chatId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from<ChatMessage>('messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}
