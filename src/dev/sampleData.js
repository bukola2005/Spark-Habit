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
  {
    id: 'read',
    name: 'Read a Book',
    description: 'At least 10 pages',
    icon: 'book-outline',
    color: 'sage',
    doneToday: false,
    history: makeHistory(1, 0.7),
    focus: { minutes: 25, breakMinutes: 5, longBreakMinutes: 15, goal: 2 },
  },
  {
    id: 'exercise',
    name: 'Exercise',
    description: 'Gym or a 20-minute walk',
    icon: 'barbell-outline',
    color: 'terracotta',
    doneToday: false,
    history: makeHistory(2, 0.5),
  },
  {
    id: 'meditate',
    name: 'Meditate',
    description: 'Ten quiet minutes',
    icon: 'flower-outline',
    color: 'lavender',
    doneToday: true,
    history: makeHistory(3, 0.62),
    focus: { minutes: 10, breakMinutes: 2, longBreakMinutes: 10, goal: 1 },
  },
  {
    id: 'water',
    name: 'Drink Water',
    description: 'Eight glasses',
    icon: 'water-outline',
    color: 'sky',
    doneToday: false,
    history: makeHistory(4, 0.78),
  },
  {
    id: 'journal',
    name: 'Journal',
    description: 'A few lines before bed',
    icon: 'create-outline',
    color: 'honey',
    doneToday: false,
    history: makeHistory(5, 0.45),
  },
];

/** First day of the season (calendar quarter) that `date` falls in. */
export function seasonStart(date = new Date()) {
  return new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1);
}

/**
 * Every completed habit-day between two dates, oldest first. Each entry is
 * one marble: which habit it came from and the day it was earned.
 */
export function marbleLogBetween(from, to) {
  const out = [];
  for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
    const key = dayKey(d);
    for (const h of sampleHabits) {
      if (h.history.has(key)) out.push({ habitId: h.id, color: h.color, date: new Date(d) });
    }
  }
  return out;
}

/** The same, as marble colours only (what the jar drawing needs). */
export function marblesBetween(from, to) {
  return marbleLogBetween(from, to).map((m) => m.color);
}

/**
 * Marbles already in this season's jar (before today). Calculated from the
 * same history the cards and Progress use, so every screen agrees.
 */
const today0 = new Date();
today0.setHours(0, 0, 0, 0);
export const sampleSeasonLog = marbleLogBetween(seasonStart(today0), today0);
export const sampleSeasonMarbles = sampleSeasonLog.map((m) => m.color);

/** Find a sample habit by id. */
export function sampleHabit(id) {
  return sampleHabits.find((h) => h.id === id) ?? sampleHabits[0];
}

function daysAgo(n, hour = 8, minute = 15) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d;
}

/**
 * Sample photo memories. `photos` is how many pictures the moment has;
 * the preview draws soft placeholder tiles instead of real photos.
 */
export const sampleMemories = {
  read: [
    { id: 'r1', date: daysAgo(1, 21, 30), caption: 'Finished chapter seven before bed.', photos: 3 },
    { id: 'r2', date: daysAgo(5, 9, 10), caption: 'Sunday reading spot by the window.', photos: 1 },
    { id: 'r3', date: daysAgo(12, 18, 45), caption: 'A new book from the library.', photos: 2 },
    { id: 'r4', date: daysAgo(26, 20, 5), caption: 'First page of the cycle.', photos: 1 },
  ],
  exercise: [
    { id: 'e1', date: daysAgo(2, 7, 0), caption: 'Morning walk, 20 minutes.', photos: 3 },
    { id: 'e2', date: daysAgo(6, 18, 30), caption: 'Leg day done.', photos: 1 },
    { id: 'e3', date: daysAgo(15, 6, 40), caption: 'Sunrise on the way to the gym.', photos: 2 },
  ],
  meditate: [
    { id: 'm1', date: daysAgo(1, 6, 50), caption: 'Ten quiet minutes with tea.', photos: 1 },
    { id: 'm2', date: daysAgo(9, 22, 0), caption: 'Evening wind-down.', photos: 2 },
  ],
  water: [{ id: 'w1', date: daysAgo(3, 13, 20), caption: 'New bottle, new habit.', photos: 1 }],
  journal: [],
};

/** Past season jars for the shelf (newest first). */
const lastSeason = new Date(seasonStart(today0));
lastSeason.setMonth(lastSeason.getMonth() - 3);
const lastSeasonColors = marblesBetween(lastSeason, seasonStart(today0));
const monthName = (d) => d.toLocaleDateString('en-GB', { month: 'short' });
const lastSeasonEnd = new Date(lastSeason.getFullYear(), lastSeason.getMonth() + 2, 1);
export const sampleShelf = [
  {
    id: 'last',
    label: `${monthName(lastSeason)} – ${monthName(lastSeasonEnd)}`,
    marbles: lastSeasonColors.length,
    colors: lastSeasonColors,
  },
];

/** Where each sample habit is in its current cycle. */
export const sampleCycles = {
  read: { day: 24, length: 30, label: '1 month' },
  exercise: { day: 10, length: 61, label: '2 months' },
  meditate: { day: 6, length: 10, label: '10 days' },
  water: { day: 40, length: 92, label: '3 months' },
  journal: { day: 3, length: 7, label: '7 days' },
};

/**
 * Sample focus-timer sessions for the habits that use the timer. Every
 * done day has the goal's worth of full sessions; today Read a Book has
 * one of its two, so the "1 of 2" state can be seen.
 */
function makeFocusSessions() {
  const out = [];
  const today = new Date();
  for (const h of sampleHabits) {
    if (!h.focus) continue;
    for (let i = 0; i < 60; i++) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const key = dayKey(day);
      const count = i === 0 ? (h.doneToday ? h.focus.goal : 1) : h.history.has(key) ? h.focus.goal : 0;
      for (let n = 0; n < count; n++) {
        out.push({
          id: `${h.id}-${key}-${n}`,
          habitId: h.id,
          logDate: key,
          focusedSeconds: h.focus.minutes * 60,
          completed: true,
        });
      }
    }
  }
  return out;
}
export const sampleFocusSessions = makeFocusSessions();
