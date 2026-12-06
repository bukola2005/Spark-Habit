/**
 * Design tokens: the single source of visual values for Spark Habit.
 *
 * Direction (approved): beige/cream + calm green, from the AI concept board.
 * Exact values are PROVISIONAL. Changing the palette later means editing
 * this file only. Components refer to tokens by role ("surface", "primary"),
 * never by raw hex values.
 */

export const colors = {
  // Backgrounds
  background: '#F5EFE4', // warm cream page background
  surface: '#FFFCF6', // cards, inputs, tab bar
  surfaceMuted: '#EDE5D6', // subtle fills, empty states

  // Calm green
  primary: '#3E5A36', // main buttons, active tab, key accents
  onPrimary: '#FFFFFF', // text/icons placed on `primary`
  primarySoft: '#A9C39B', // marbles, progress fills
  primaryTint: '#E2EAD8', // soft green backgrounds (chips, notices)

  // Warm accents, used sparingly
  accent: '#F3E2C4', // sand/peach pills ("Every small step…")
  spark: '#E2AE3F', // golden sparkle
  sparkTint: '#F6EBCF', // soft gold badge background
  heart: '#E9796B', // small heart in the encouragement pill

  // Text
  text: '#26301F', // main text (deep green-black)
  textMuted: '#5F6658', // secondary text (meets WCAG AA on background)

  // Lines
  border: '#E4DBC9',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

/**
 * Each habit picks one of these. Its marbles, heatmap and icon use it,
 * so you can tell habits apart at a glance (like HabitKit), while staying
 * soft enough to sit on the beige background.
 */
export const habitColors = {
  sage: '#7FA36B',
  terracotta: '#C9805F',
  sky: '#6F9DBA',
  lavender: '#9888C0',
  honey: '#C9A24E',
  rose: '#C98292',
};

/** Soft, warm shadow for raised elements (rows, tab bar). */
export const shadow = {
  shadowColor: '#5B4A2C',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2, // Android uses `elevation` instead of shadow* properties
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

/** Content never stretches wider than this (e.g. on an Android tablet). */
export const MAX_CONTENT_WIDTH = 720;
