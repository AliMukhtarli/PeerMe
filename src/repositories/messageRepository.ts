import { getSupabaseClient } from '@/lib/supabase';
import type { Conversation, Message } from '@/types/database';

export async function fetchConversations(): Promise<Conversation[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('conversations').select('*').order('updated_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchConversation(conversationId: string): Promise<Conversation | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('conversations').select('*').eq('id', conversationId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function sendMessage(input: {
  conversationId: string;
  senderId: string;
  body: string;
}): Promise<Message> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: input.conversationId,
      sender_id: input.senderId,
      body: input.body,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}
