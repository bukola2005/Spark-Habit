/**
 * Design tokens: the single source of visual values for Little Cove.
 *
 * BRAND PALETTE (approved, "Cove" colour card + the user's sea photos):
 *   Deep Sea   #006BBB   main buttons, active states
 *   Sky Water  #30A0E0   soft fills, progress
 *   Sun        #FFC872   warm highlights (never text)
 *   Sand       #FFE3B3   pills, badges, the beach
 *   Lagoon     #3FC9B8   the turquoise of the cave water (accents)
 *   Ink        #0E2A3D   text: a deep night-sea navy
 * Every other value here is a lighter/darker step of those.
 * Components refer to tokens by role ("surface", "primary"), never raw hex.
 */

export const brand = {
  deepSea: '#006BBB',
  sky: '#30A0E0',
  sun: '#FFC872',
  sand: '#FFE3B3',
  lagoon: '#3FC9B8',
  ink: '#0E2A3D',
};

export const colors = {
  // Backgrounds: warm white sand, fading to a soft beach at the edges
  background: '#FFF9F0',
  backgroundDeep: '#FDEBD0',
  surface: '#FFFFFF', // cards, inputs, tab bar
  surfaceMuted: '#EEF5F8', // subtle fills, chips: a whisper of sea

  // Sea blues
  primary: brand.deepSea, // main buttons, active tab, ticks (white text 5.5:1)
  onPrimary: '#FFFFFF',
  primarySoft: brand.sky, // progress rings, soft fills
  primaryTint: '#E1F0FA', // pale water backgrounds
  lagoon: brand.lagoon,
  lagoonTint: '#DDF5F1',

  // Warm sun and sand accents
  accent: '#FFF0D9', // sand pills ("Every small step…")
  accentStrong: brand.sand, // badges, selected sand elements
  spark: '#F0A92E', // sun sparkle (a deeper step of Sun so it shows on white)
  sparkTint: '#FFF1D6',
  heart: '#E0664F', // small coral heart

  // Text
  text: brand.ink,
  textMuted: '#4F6474', // secondary text (5.9:1 on background, WCAG AA)

  // Lines
  border: '#E7E2D8',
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
 * Each habit picks one of these. Its shells, history grid and icon use it,
 * so you can tell habits apart at a glance.
 *
 * Checked with the dataviz palette validator on the surface colour:
 * distinguishable for colour-blind users and from each other. Sun is light
 * against white, so habit names are always shown as text too (colour is
 * never the only way to tell habits apart).
 */
export const habitColors = {
  ocean: '#1F6FB2',
  coral: '#E0664F',
  seaglass: '#1B9A8B',
  lilac: '#8B63C9',
  sun: '#D4961C',
  shell: '#C4508A',
};

/** Friendly names for the colour picker (screen readers read these). */
export const habitColorNames = {
  ocean: 'Ocean blue',
  coral: 'Coral',
  seaglass: 'Sea glass',
  lilac: 'Lilac',
  sun: 'Sun gold',
  shell: 'Pink shell',
};

/** Soft, cool shadow for raised elements (cards, tab bar). */
export const shadow = {
  shadowColor: '#0E2A3D',
  shadowOpacity: 0.07,
  shadowRadius: 14,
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
