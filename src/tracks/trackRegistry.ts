import type { LearningTrackId, TrackDefinition } from '../types/tracks';

/**
 * Central Learning Track Registry.
 * Add future tracks here without rewriting routing, auth, or existing track UIs.
 */
export const LEARNING_TRACKS: TrackDefinition[] = [
  {
    id: 'gate-2028',
    category: 'Exam Preparation',
    name: 'GATE 2028',
    subtitle: 'Computer Science & Engineering (CSE)',
    description: 'Prepare systematically for GATE Computer Science and Engineering.',
    routeHash: '#/track/gate-2028',
    available: true,
  },
  {
    id: 'python-dsa',
    category: 'Placement Preparation',
    name: 'Python + DSA',
    subtitle: '5-Month Beginner-to-Interview Studio',
    description:
      'Build programming fundamentals, master important DSA concepts and prepare for software placement coding rounds.',
    routeHash: '#/track/python-dsa',
    available: true,
  },
];

export const TRACK_CATEGORIES: TrackDefinition['category'][] = [
  'Exam Preparation',
  'Placement Preparation',
];

export function getTrackDefinition(id: LearningTrackId): TrackDefinition {
  return LEARNING_TRACKS.find((t) => t.id === id) ?? LEARNING_TRACKS[0];
}

export function parseTrackFromHash(hash: string): LearningTrackId | null {
  const clean = hash.replace(/^#/, '').trim();
  if (clean.startsWith('/track/gate-2028')) return 'gate-2028';
  if (clean.startsWith('/track/python-dsa')) return 'python-dsa';
  return null;
}

export function navigateToTrackHash(trackId: LearningTrackId | null): void {
  const target = trackId ? getTrackDefinition(trackId).routeHash : '#/tracks';
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}
