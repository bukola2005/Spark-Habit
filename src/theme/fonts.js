/**
 * Typography.
 *
 * On Android/iOS, a custom font is loaded as separate files per weight,
 * and each weight gets its own family name (e.g. "Outfit_600SemiBold").
 * CSS-style `fontWeight` does not pick between them, so we name the family
 * explicitly through the `fonts` map below.
 *
 * Fonts:
 *  - Fraunces, a soft, rounded serif, for titles and the wordmark: calm and
 *    personal, like a journal.
 *  - Outfit (clean, not chunky) for everything you read and tap.
 * Swapping fonts = changing the imports and the `fonts` map in this file.
 */
import { Fraunces_500Medium, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';

/** Passed to `useFonts()` in the root layout. */
export const fontFiles = {
  Fraunces_500Medium,
  Fraunces_600SemiBold,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
};

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  serif: 'Fraunces_500Medium',
  serifStrong: 'Fraunces_600SemiBold',
};

/** Text styles by role. Components use these names, not raw sizes. */
export const textVariants = {
  display: { fontFamily: fonts.serifStrong, fontSize: 32, lineHeight: 40 },
  title: { fontFamily: fonts.serifStrong, fontSize: 26, lineHeight: 34 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
};
