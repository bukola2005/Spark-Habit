import { dayKey, daysBefore, mondayIndex } from './dates';

/*
 * Habit statistics, calculated from the set of completed days.
 * Nothing here is stored: it is always re-derived from the records,
 * so it can never disagree with the history.
 *
 * For now every habit is treated as daily. Phase 3 adds scheduled
 * weekdays and skips (decision D2/D2b).
 */

/**
 * Current streak: consecutive completed days ending today.
 * If today isn't done YET, the streak still counts up to yesterday,
 * because the day isn't over, so it's not broken.
 */
export function currentStreak(doneKeys, today = new Date()) {
  let streak = 0;
  let day = doneKeys.has(dayKey(today)) ? today : daysBefore(today, 1);
  while (doneKeys.has(dayKey(day))) {
    streak += 1;
    day = daysBefore(day, 1);
  }
  return streak;
}

/** How many days this week (Monday → today) are completed. */
export function doneThisWeek(doneKeys, today = new Date()) {
  let count = 0;
  for (let i = 0; i <= mondayIndex(today); i++) {
    if (doneKeys.has(dayKey(daysBefore(today, i)))) count += 1;
  }
  return count;
}

/** The longest run of consecutive completed days anywhere in the history. */
export function longestStreak(doneKeys) {
  const days = [...doneKeys].sort();
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of days) {
    const date = new Date(`${key}T12:00:00`); // midday avoids daylight-saving edge cases
    const isNextDay = previous && Math.round((date - previous) / 86400000) === 1;
    run = isNextDay ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return best;
}
