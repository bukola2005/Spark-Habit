/**
 * Focus timer (Pomodoro) helpers: pure functions, no screens.
 * A habit with the timer on has { minutes, breakMinutes, longBreakMinutes, goal }.
 * A session is { habitId, logDate ("2026-12-12"), focusedSeconds, completed }.
 */
import { dayKey, daysBefore, mondayIndex } from '@/lib/dates';

/** A long break comes after every 4th focus session. */
export const SESSIONS_BEFORE_LONG_BREAK = 4;

/** Full sessions finished today for one habit (these count towards the goal). */
export function sessionsToday(sessions, habitId, today = new Date()) {
  const key = dayKey(today);
  return sessions.filter((s) => s.habitId === habitId && s.logDate === key && s.completed).length;
}

/** Seconds focused since Monday (all sessions, finished or stopped early). */
export function secondsThisWeek(sessions, habitId, today = new Date()) {
  const monday = dayKey(daysBefore(today, mondayIndex(today)));
  const todayKey = dayKey(today);
  return sessions
    .filter((s) => (!habitId || s.habitId === habitId) && s.logDate >= monday && s.logDate <= todayKey)
    .reduce((sum, s) => sum + s.focusedSeconds, 0);
}

/** Seconds focused in a given month (keys start with "2026-12"). */
export function secondsInMonth(sessions, monthDate = new Date(), habitId) {
  const prefix = dayKey(monthDate).slice(0, 7);
  return sessions
    .filter((s) => (!habitId || s.habitId === habitId) && s.logDate.startsWith(prefix))
    .reduce((sum, s) => sum + s.focusedSeconds, 0);
}

/** Every second ever focused on a habit. */
export function totalSeconds(sessions, habitId) {
  return sessions.filter((s) => !habitId || s.habitId === habitId).reduce((sum, s) => sum + s.focusedSeconds, 0);
}

/** "1h 25m", "40m", "0m": friendly totals for stats. */
export function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** "24:59": the countdown on the timer. */
export function formatClock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** What comes after a phase: focus → (long) break → focus. */
export function nextPhase(phase, focusDoneThisSitting) {
  if (phase !== 'focus') return 'focus';
  return focusDoneThisSitting % SESSIONS_BEFORE_LONG_BREAK === 0 ? 'longBreak' : 'break';
}
