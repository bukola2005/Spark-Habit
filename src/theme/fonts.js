/**
 * Typography.
 *
 * On Android/iOS, a custom font is loaded as separate files per weight,
 * and each weight gets its own family name (e.g. "PlusJakartaSans_600SemiBold").
 * CSS-style `fontWeight` does not pick between them, so we name the family
 * explicitly through the `fonts` map below.
 *
 * Font choice is PROVISIONAL: Plus Jakarta Sans is the current placeholder
 * while candidates are compared. Swapping fonts = changing the imports and
 * the `fonts` map in this file.
 */
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

/** Passed to `useFonts()` in the root layout. */
export const fontFiles = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
};

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

/** Text styles by role. Components use these names, not raw sizes. */
export const textVariants = {
  display: { fontFamily: fonts.semibold, fontSize: 32, lineHeight: 40 },
  title: { fontFamily: fonts.semibold, fontSize: 24, lineHeight: 32 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
};
