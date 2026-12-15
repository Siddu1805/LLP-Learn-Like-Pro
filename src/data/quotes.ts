export interface MotivationalQuote {
  id: string;
  text: string;
  subtext?: string;
}

export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  {
    id: 'q1',
    text: 'One hour today is better than ten hours tomorrow.',
    subtext: 'Small, repeatable sessions compound into mastery.',
  },
  {
    id: 'q2',
    text: 'Consistency creates the rank that motivation cannot.',
    subtext: 'Show up for your 60-minute block even on quiet days.',
  },
  {
    id: 'q3',
    text: "You're not behind. You're building your foundation.",
    subtext: 'GATE 2028 rewards deep conceptual clarity over rushed coverage.',
  },
  {
    id: 'q4',
    text: 'Every question you solve is one step closer.',
    subtext: 'Each mistake uncovered today is a mark saved in the exam hall.',
  },
  {
    id: 'q5',
    text: 'Your future rank is built in today’s one-hour session.',
    subtext: '35 minutes of focus, 15 minutes of practice, 10 minutes of reflection.',
  },
  {
    id: 'q6',
    text: "Don't compare your Week 1 with someone else's Week 40.",
    subtext: 'Stay faithful to your own weekly cadence.',
  },
  {
    id: 'q7',
    text: 'Slow progress is still progress.',
    subtext: 'Understanding one subtle pointer rule beats skimming five chapters.',
  },
  {
    id: 'q8',
    text: 'Rest today. Return stronger tomorrow.',
    subtext: 'Deliberate rest consolidates problem-solving intuition.',
  },
];

export const OFFICIAL_GATE_PAPER_LINKS = [
  {
    year: 2025,
    organizer: 'IIT Roorkee',
    label: 'GATE 2025 Official Question Papers & Keys (IITR)',
    url: 'https://gate2025.iitr.ac.in/',
  },
  {
    year: 2024,
    organizer: 'IISc Bengaluru',
    label: 'GATE 2024 Official Question Papers & Keys (IISc)',
    url: 'https://gate2024.iisc.ac.in/',
  },
  {
    year: 2023,
    organizer: 'IIT Kanpur',
    label: 'GATE 2023 Official Archive (IITK)',
    url: 'https://gate.iitk.ac.in/',
  },
  {
    year: 2022,
    organizer: 'IIT Kharagpur',
    label: 'GATE 2022 Official Archive (IITKGP)',
    url: 'https://gate.iitkgp.ac.in/',
  },
];
