export const APP_NAME = 'PeerMe';
export const APP_TAGLINE = 'Find your peers. Learn together.';
export const APP_DESCRIPTION =
  'Private campus peer network for Holberton School Azerbaijan students.';

export const EDUCATION_PROGRAMS = [
  { slug: 'machine-learning', name: 'Machine Learning' },
  { slug: 'full-stack-foundation', name: 'Full Stack Foundation' },
  { slug: 'full-stack-web', name: 'Full Stack Web' },
  { slug: 'cyber', name: 'Cyber' },
] as const;

export type EducationProgramSlug = (typeof EDUCATION_PROGRAMS)[number]['slug'];

export const PRESENCE_STATUSES = [
  { id: 'studying', label: 'Studying' },
  { id: 'need_help', label: 'Need Help' },
  { id: 'available_for_help', label: 'Available for Help' },
  { id: 'open_to_collaborate', label: 'Open to Collaborate' },
] as const;

export type PresenceStatusId = (typeof PRESENCE_STATUSES)[number]['id'];

export const STORAGE_KEYS = {
  themePreference: 'peerme.theme.preference',
  pendingAvatarUri: 'peerme.registration.pendingAvatarUri',
  languagePreference: 'peerme.language.preference',
} as const;

export const AVATAR_BUCKET = 'avatars';
export const MESSAGE_ATTACHMENT_BUCKET = 'message-attachments';
