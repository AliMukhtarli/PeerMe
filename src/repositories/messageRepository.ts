import type { RealtimeChannel } from '@supabase/supabase-js';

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

export async function getOrCreateDirectConversation(currentUserId: string, peerUserId: string): Promise<Conversation> {
  if (currentUserId === peerUserId) {
    throw new Error('errors.cannotMessageSelf');
  }

  const supabase = getSupabaseClient();
  const { data: conversationId, error } = await supabase.rpc('get_or_create_direct_conversation', {
    peer_id: peerUserId,
  });

  if (error) {
    if (error.message.toLowerCase().includes('yourself')) {
      throw new Error('errors.cannotMessageSelf');
    }

    throw error;
  }

  if (!conversationId) {
    throw new Error('errors.startConversation');
  }

  const conversation = await fetchConversation(conversationId);
  if (!conversation) {
    throw new Error('errors.startConversation');
  }

  return conversation;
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

export function subscribeToConversationMessages(
  conversationId: string,
  onInsert: (message: Message) => void,
): () => void {
  const supabase = getSupabaseClient();
  const channel: RealtimeChannel = supabase
    .channel(`conversation-messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        onInsert(payload.new as Message);
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export function subscribeToConversationInbox(onChange: () => void): () => void {
  const supabase = getSupabaseClient();
  const channel: RealtimeChannel = supabase
    .channel('conversation-inbox')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'conversations',
      },
      () => {
        onChange();
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export function mergeMessagesById(current: Message[], incoming: Message): Message[] {
  if (current.some((message) => message.id === incoming.id)) {
    return current;
  }

  return [...current, incoming];
}
