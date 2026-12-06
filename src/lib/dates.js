/**
 * Date helpers. "Days" are the user's LOCAL calendar days (see decision D4/§2.8):
 * a habit ticked at 11pm belongs to that evening's date, wherever the phone is.
 */

/** "2026-12-06" for a Date, in local time. */
export function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** A new Date `n` days before `date` (n can be negative). */
export function daysBefore(date, n) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - n);
  return copy;
}

/** 0 = Monday … 6 = Sunday (weeks start on Monday). */
export function mondayIndex(date) {
  return (date.getDay() + 6) % 7;
}
