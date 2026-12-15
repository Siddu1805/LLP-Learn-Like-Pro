export type LearningTrackId = 'gate-2028' | 'python-dsa';

export type TrackCategory = 'Exam Preparation' | 'Placement Preparation';

export interface TrackDefinition {
  id: LearningTrackId;
  category: TrackCategory;
  name: string;
  subtitle: string;
  description: string;
  routeHash: string;
  available: boolean;
}
