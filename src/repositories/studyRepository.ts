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

  return data;
}

function getPostgrestErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }

  return undefined;
}

export async function joinStudySession(sessionId: string, userId: string): Promise<void> {
  const session = await fetchStudySession(sessionId);

  if (!session) {
    throw new Error('errors.sessionMissing');
  }

  if (session.status !== 'scheduled' && session.status !== 'active') {
    throw new Error('errors.sessionClosed');
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.from('study_session_members').insert({
    session_id: sessionId,
    user_id: userId,
  });

  if (error) {
    const code = getPostgrestErrorCode(error);

    if (code === '23505') {
      throw new Error('errors.duplicateJoin');
    }

    if (code === '42501') {
      throw new Error('errors.sessionClosed');
    }

    throw error;
  }
}

export async function leaveStudySession(sessionId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError) {
    throw authError;
  }

  if (!authData.user?.id) {
    throw new Error('errors.leaveSession');
  }

  const { data, error } = await supabase
    .from('study_session_members')
    .delete()
    .eq('session_id', sessionId)
    .eq('user_id', authData.user.id)
    .select('session_id');

  if (error) {
    throw error;
  }

  if (!data?.length) {
    throw new Error('errors.leaveSession');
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
