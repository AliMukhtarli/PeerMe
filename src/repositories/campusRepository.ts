import { getSupabaseClient } from '@/lib/supabase';
import type { CampusPresence, PresenceStatus } from '@/types/database';

export async function fetchCampusPresence(): Promise<CampusPresence[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('campus_presence').select('*').eq('is_on_campus', true);

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchOwnPresence(userId: string): Promise<CampusPresence | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('campus_presence').select('*').eq('user_id', userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function saveOwnPresence(
  userId: string,
  updates: {
    isOnCampus: boolean;
    availabilityStatus: PresenceStatus;
  },
): Promise<CampusPresence> {
  const supabase = getSupabaseClient();
  const existing = await fetchOwnPresence(userId);
  const now = new Date().toISOString();
  const payload = {
    is_on_campus: updates.isOnCampus,
    availability_status: updates.availabilityStatus,
    checked_in_at: updates.isOnCampus ? now : existing?.checked_in_at ?? null,
    checked_out_at: updates.isOnCampus ? null : now,
    updated_at: now,
  };

  if (existing) {
    const { data, error } = await supabase
      .from('campus_presence')
      .update(payload)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  const { data, error } = await supabase
    .from('campus_presence')
    .insert({
      user_id: userId,
      ...payload,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}
