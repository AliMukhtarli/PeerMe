/**
 * UI preview fixtures only.
 * These records are never written to Supabase and must stay visually labeled as preview data.
 */
export const homePreview = {
  occupancy: {
    studentsOnCampus: 18,
    availableForHelp: 5,
    openSeatsHint: 'Live occupancy appears after campus presence is connected.',
  },
  availablePeers: [
    { id: 'preview-1', name: 'Aylin M.', program: 'Full Stack Web', status: 'Available for Help' },
    { id: 'preview-2', name: 'Rauf K.', program: 'Cyber', status: 'Available for Help' },
    { id: 'preview-3', name: 'Nigar S.', program: 'Machine Learning', status: 'Open to Collaborate' },
  ],
  recentSessions: [
    { id: 'preview-session-1', title: 'C pointers clinic', topic: 'Low-level debugging', when: 'Today · 16:00' },
    { id: 'preview-session-2', title: 'React Native study block', topic: 'Navigation and state', when: 'Tomorrow · 11:00' },
  ],
} as const;
