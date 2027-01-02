import { getSupabaseClient } from '@/lib/supabase';
import type { StudySession } from '@/types/database';
import { isFutureIsoTimestamp } from '@/utils/bakuDateTime';

export async function fetchStudySessions(): Promise<StudySession[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .in('status', ['scheduled', 'active'])
    .order('starts_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchStudySession(sessionId: string): Promise<StudySession | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('study_sessions').select('*').eq('id', sessionId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function fetchStudySessionMemberIds(sessionId: string): Promise<string[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('study_session_members').select('user_id').eq('session_id', sessionId);

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => row.user_id);
}

export async function createStudySession(input: {
  hostId: string;
  title: string;
  topic: string;
  locationLabel?: string;
  startsAt: string;
}): Promise<StudySession> {
  if (!input.startsAt.trim()) {
    throw new Error('validation.sessionStartRequired');
  }

  if (!isFutureIsoTimestamp(input.startsAt)) {
    throw new Error('validation.sessionStartPast');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('study_sessions')
    .insert({
      host_id: input.hostId,
      title: input.title,
      topic: input.topic,
      location_label: input.locationLabel ?? null,
      starts_at: input.startsAt,
      status: 'scheduled',
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  const { error: memberError } = await supabase.from('study_session_members').insert({
    session_id: data.id,
    user_id: input.hostId,
  });

  if (memberError) {
    throw memberError;
  }

  return data;
}

export async function joinStudySession(sessionId: string, userId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('study_session_members').insert({
    session_id: sessionId,
    user_id: userId,
  });

  if (error) {
    throw error;
  }
}

export async function deleteStudySession(sessionId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('study_sessions').delete().eq('id', sessionId).select('id');

  if (error) {
    throw error;
  }

  if (!data?.length) {
    throw new Error('errors.deleteSession');
  }
}
