import {
  fetchEducationPrograms,
  fetchProfile,
  fetchProfilesByIds,
  getAvatarSignedUrl,
  updateProfile,
  uploadAvatar,
} from '@/repositories/profileRepository';
import type { Profile } from '@/types/database';

export async function loadCurrentProfile(userId: string): Promise<Profile | null> {
  return fetchProfile(userId);
}

export async function completeStudentProfile(params: {
  userId: string;
  avatarUri?: string;
  mimeType?: string;
  existingAvatarPath?: string | null;
  bio?: string;
  skills?: string[];
}): Promise<Profile> {
  const avatarPath = params.avatarUri
    ? await uploadAvatar(params.userId, params.avatarUri, params.mimeType)
    : params.existingAvatarPath;

  if (!avatarPath) {
    throw new Error('Add a profile photo to continue.');
  }

  return updateProfile(params.userId, {
    avatar_path: avatarPath,
    bio: params.bio ?? null,
    skills: params.skills ?? [],
    profile_completed: true,
  });
}

export async function saveProfileAvatar(userId: string, avatarUri: string, mimeType?: string): Promise<Profile> {
  const avatarPath = await uploadAvatar(userId, avatarUri, mimeType);

  return updateProfile(userId, {
    avatar_path: avatarPath,
  });
}

export async function saveProfileEdits(
  userId: string,
  updates: Partial<Pick<Profile, 'first_name' | 'last_name' | 'bio' | 'skills' | 'education_program_id'>>,
): Promise<Profile> {
  return updateProfile(userId, updates);
}

export async function resolveAvatarUrl(profile: Profile | null): Promise<string | null> {
  if (!profile?.avatar_path) {
    return null;
  }

  return getAvatarSignedUrl(profile.avatar_path);
}

export { fetchEducationPrograms, fetchProfilesByIds };
