import { AVATAR_BUCKET } from '@/config/app';
import { getSupabaseClient } from '@/lib/supabase';
import type { EducationProgram, Profile } from '@/types/database';

export async function fetchEducationPrograms(): Promise<EducationProgram[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('education_programs').select('*').order('name');

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchProfilesByIds(userIds: string[]): Promise<Profile[]> {
  if (userIds.length === 0) {
    return [];
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('profiles').select('*').in('id', userIds);

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, 'first_name' | 'last_name' | 'bio' | 'skills' | 'education_program_id' | 'avatar_path' | 'profile_completed'>>,
): Promise<Profile> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function uploadAvatar(userId: string, uri: string, mimeType = 'image/jpeg'): Promise<string> {
  const supabase = getSupabaseClient();
  const extension = mimeType.includes('png') ? 'png' : 'jpg';
  const path = `${userId}/avatar.${extension}`;
  const response = await fetch(uri);
  const blob = await response.blob();

  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, blob, {
    upsert: true,
    contentType: mimeType,
  });

  if (error) {
    throw error;
  }

  return path;
}

export async function getAvatarSignedUrl(path: string): Promise<string | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path, 60 * 60);

  if (error) {
    return null;
  }

  return data.signedUrl;
}
