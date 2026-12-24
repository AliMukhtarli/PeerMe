/**
 * UI preview fixtures only. Not live conversations.
 */
export const messagesPreview = [
  {
    id: 'preview-direct-1',
    title: 'Aylin M.',
    preview: 'Are you on campus for the recursion review?',
    unread: 2,
    type: 'direct' as const,
  },
  {
    id: 'preview-group-1',
    title: 'Cyber cohort lab',
    preview: 'Shared the packet capture notes.',
    unread: 0,
    type: 'group' as const,
  },
];
