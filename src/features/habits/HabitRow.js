import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * One habit on the Today list. The whole row is the tap target
 * (big and easy to hit). The circle on the right shows done/not done.
 */
export default function HabitRow({ name, icon, done, onToggle }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={name}
      style={({ pressed }) => [styles.row, done && styles.rowDone, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={24} color={colors.primary} />
      <AppText variant="bodyStrong" style={styles.name} numberOfLines={1}>
        {name}
      </AppText>
      <View style={[styles.check, done && styles.checkDone]}>
        {done ? <Ionicons name="checkmark" size={18} color={colors.onPrimary} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  rowDone: { borderColor: colors.primarySoft },
  pressed: { opacity: 0.85 },
  name: { flex: 1 },
  check: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: '#BDB4A2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
});
