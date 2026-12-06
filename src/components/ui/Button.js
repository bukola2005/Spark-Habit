import { Pressable, StyleSheet } from 'react-native';

import AppText from './AppText';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Buttons come in two variants:
 * - "primary": the one main action on a screen (e.g. "Save habit")
 * - "secondary": quieter actions
 */
export default function Button({ title, onPress, variant = 'primary', disabled = false, style }) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <AppText
        variant="bodyStrong"
        style={{ color: isPrimary ? colors.onPrimary : colors.primary }}
      >
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52, // comfortably above the 48px minimum touch target
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});
