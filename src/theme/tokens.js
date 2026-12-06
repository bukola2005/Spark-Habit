/**
 * Design tokens: the single source of visual values for Spark Habit.
 *
 * BRAND PALETTE (approved):
 *   Sage Green       #9DA360
 *   Soft Cream       #FDF6E4
 *   Deep Olive Green #3C441B
 *   Warm Beige       #DFD3A5
 * Every other value here is a lighter/darker step of those four.
 * Components refer to tokens by role ("surface", "primary"), never raw hex.
 */

export const brand = {
  sage: '#9DA360',
  cream: '#FDF6E4',
  olive: '#3C441B',
  beige: '#DFD3A5',
};

export const colors = {
  // Backgrounds
  background: brand.cream, // page background
  backgroundDeep: '#F4EAD0', // edges of the soft background glow
  surface: '#FFFCF4', // cards, inputs, tab bar (a touch lighter than cream)
  surfaceMuted: '#F3ECD6', // subtle fills, chips

  // Greens
  primary: brand.olive, // main buttons, active tab, ticks
  onPrimary: '#FFFFFF', // text/icons on `primary`
  primarySoft: brand.sage, // progress rings, soft fills
  primaryTint: '#E9EBD2', // pale sage backgrounds

  // Warm accents
  accent: '#EFE6C3', // beige pills ("Every small step…"), lighter step of Warm Beige
  accentStrong: brand.beige, // badges, selected beige elements
  spark: '#D9A430', // golden sparkle
  sparkTint: '#F5EBCB', // soft gold badge background
  heart: '#E07A66', // small heart in the encouragement pill

  // Text
  text: '#2C3214', // main text (a deeper step of Deep Olive)
  textMuted: '#666A4E', // secondary text (5:1 on cream, meets WCAG AA)

  // Lines
  border: '#E9E0C4',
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
  // Checked with the dataviz palette validator: distinguishable for
  // colour-blind users and from each other. Habit names are always shown as
  // text too, so colour is never the only way to tell habits apart.
  sage: '#7E9437',
  sky: '#2F79A8',
  terracotta: '#D06A3A',
  lavender: '#8662C0',
  honey: '#C8971E',
  rose: '#B84F7E',
};

/** Soft, warm shadow for raised elements (rows, tab bar). */
export const shadow = {
  shadowColor: '#4A4320',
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
