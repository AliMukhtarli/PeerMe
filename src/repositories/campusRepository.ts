import { CAMPUS_LAYOUT_ID } from '@/features/campus/campusLayout';
import { getSupabaseClient } from '@/lib/supabase';
import type { CampusPresence, CampusSeat, PresenceStatus } from '@/types/database';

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

export async function fetchCampusSeatById(seatId: string): Promise<CampusSeat | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('campus_seats').select('*').eq('id', seatId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function fetchCampusSeats(): Promise<CampusSeat[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('campus_seats')
    .select('*')
    .eq('layout_id', CAMPUS_LAYOUT_ID)
    .order('label');

  if (error) {
    throw error;
  }

  return data ?? [];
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
    seat_id: updates.isOnCampus ? existing?.seat_id ?? null : null,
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

export async function assignOwnSeat(userId: string, seatId: string): Promise<CampusPresence> {
  const supabase = getSupabaseClient();
  const ownPresence = await fetchOwnPresence(userId);

  if (!ownPresence?.is_on_campus) {
    throw new Error('errors.checkInToSit');
  }

  const { data: occupants, error: occupantError } = await supabase
    .from('campus_presence')
    .select('user_id')
    .eq('seat_id', seatId)
    .eq('is_on_campus', true);

  if (occupantError) {
    throw occupantError;
  }

  if ((occupants ?? []).some((item) => item.user_id !== userId)) {
    throw new Error('errors.seatTaken');
  }

  const { data, error } = await supabase
    .from('campus_presence')
    .update({
      seat_id: seatId,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('errors.seatTaken');
    }

    throw error;
  }

  return data;
}

export async function clearOwnSeat(userId: string): Promise<CampusPresence> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('campus_presence')
    .update({
      seat_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export function subscribeCampusPresence(onChange: () => void): () => void {
  const supabase = getSupabaseClient();
  const channel = supabase
    .channel('campus-presence-seating')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'campus_presence' }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
