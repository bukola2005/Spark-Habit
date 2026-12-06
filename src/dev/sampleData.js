/**
 * SAMPLE DATA FOR DESIGN PREVIEWS ONLY.
 *
 * Screens use this until real habits exist (Phase 3). Every screen that
 * imports it shows a "Preview" label, and this file will be deleted once
 * real data is wired in, so sample numbers can never be mistaken for a
 * user's actual progress.
 */

import { dayKey } from '@/lib/dates';

/** Fake but repeatable history: the same habit always gets the same pattern. */
function makeHistory(seed, rate, days = 160) {
  const done = new Set();
  const today = new Date();
  for (let i = 1; i < days; i++) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const noise = Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
    // Recent weeks a little more consistent than older ones: progress!
    if (noise < rate + (i < 40 ? 0.12 : 0)) done.add(dayKey(day));
  }
  return done;
}

export const sampleHabits = [
  { id: 'read', name: 'Read a Book', description: 'At least 10 pages', icon: 'book-outline', color: 'sage', doneToday: true, history: makeHistory(1, 0.7) },
  { id: 'exercise', name: 'Exercise', description: 'Gym or a 20-minute walk', icon: 'barbell-outline', color: 'terracotta', doneToday: false, history: makeHistory(2, 0.5) },
  { id: 'meditate', name: 'Meditate', description: 'Ten quiet minutes', icon: 'flower-outline', color: 'lavender', doneToday: true, history: makeHistory(3, 0.62) },
  { id: 'water', name: 'Drink Water', description: 'Eight glasses', icon: 'water-outline', color: 'sky', doneToday: false, history: makeHistory(4, 0.78) },
  { id: 'journal', name: 'Journal', description: 'A few lines before bed', icon: 'create-outline', color: 'honey', doneToday: false, history: makeHistory(5, 0.45) },
];

/** Colours of the marbles already in this season's jar (before today). */
export const sampleSeasonMarbles = Array.from({ length: 22 }, (_, i) =>
  sampleHabits[(i * 3 + Math.floor(i / 4)) % sampleHabits.length].color,
);
