import { Text } from 'react-native';

import { textVariants } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

/**
 * The only text component screens should use.
 * React Native has no global CSS, so this is where the font is applied.
 *
 * <AppText variant="title">Today</AppText>
 * <AppText variant="caption" muted>Weekdays</AppText>
 */
export default function AppText({ variant = 'body', muted = false, style, ...props }) {
  return (
    <Text
      style={[textVariants[variant], { color: muted ? colors.textMuted : colors.text }, style]}
      {...props}
    />
  );
}
