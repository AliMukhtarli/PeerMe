import type { Profile } from '@/types/database';

export function getProfileDisplayName(
  profile: Pick<Profile, 'first_name' | 'last_name'> | null | undefined,
  fallback = 'PeerMe student',
): string {
  const name = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim();
  return name || fallback;
}
