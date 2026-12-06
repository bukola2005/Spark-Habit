import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme/tokens';

/** A soft, rounded container for grouping content. */
export default function Card({ style, ...props }) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
});
