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

  // Warm accent (sand/peach), used sparingly
  accent: '#EAD6B4',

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

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

/** Screens wider than this get the side navigation (tablet/laptop). */
export const WIDE_BREAKPOINT = 768;

/** Content never stretches wider than this, even on a laptop. */
export const MAX_CONTENT_WIDTH = 720;
