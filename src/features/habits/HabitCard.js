import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Heatmap from '@/features/habits/Heatmap';
import { currentStreak, doneThisWeek } from '@/lib/habitStats';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * A habit on the Home screen, HabitKit-style:
 * name and tick button on top, history grid in the middle, streak and
 * "this week" underneath. The tick button is the one main action.
 */
export default function HabitCard({ habit, doneKeys, done, onToggle, focusToday }) {
  const color = habitColors[habit.color];
  const streak = currentStreak(doneKeys);
  const week = doneThisWeek(doneKeys);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.iconTile, { backgroundColor: tint(color) }]}>
          <Ionicons name={habit.icon} size={20} color={color} />
        </View>
        {/* Tapping the name opens the habit's own page */}
        <Link href={`/habits/${habit.id}`} asChild>
          <Pressable style={styles.titles} accessibilityRole="link" accessibilityHint="Opens this habit">
            <AppText variant="bodyStrong" numberOfLines={1}>
              {habit.name}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1}>
              {habit.description}
            </AppText>
          </Pressable>
        </Link>
        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={`${habit.name}: ${done ? 'done today' : 'not done yet'}`}
          hitSlop={8}
          style={({ pressed }) => [
            styles.check,
            { backgroundColor: done ? color : tint(color) },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="checkmark" size={22} color={done ? colors.onPrimary : color} />
        </Pressable>
      </View>

      <Heatmap doneKeys={doneKeys} color={color} />

      <View style={styles.footer}>
        <View style={styles.chip}>
          <Ionicons name="flame" size={13} color={color} />
          <AppText variant="caption">{streak} day streak</AppText>
        </View>
        <View style={styles.chip}>
          <AppText variant="caption">{week} of 7 this week</AppText>
        </View>
        {habit.focus ? (
          <Link href={`/habits/${habit.id}/focus`} asChild>
            <Pressable
              style={StyleSheet.flatten([styles.chip, styles.focusChip, { borderColor: color }])}
              accessibilityRole="button"
              accessibilityLabel={`Start a focus session for ${habit.name}, ${focusToday ?? 0} of ${habit.focus.goal} done today`}
            >
              <Ionicons name="play" size={11} color={color} />
              <AppText variant="caption" style={{ color }}>
                Focus {Math.min(focusToday ?? 0, habit.focus.goal)}/{habit.focus.goal}
              </AppText>
            </Pressable>
          </Link>
        ) : null}
      </View>
    </View>
  );
}

/** The habit colour at low strength, for soft backgrounds. */
function tint(hex) {
  return `${hex}26`; // "26" hex = ~15% opacity
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    ...shadow,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md - 4 },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1 },
  check: {
    width: 44,
    height: 44,
    borderRadius: radius.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  footer: { flexDirection: 'row', gap: spacing.sm },
  focusChip: { marginLeft: 'auto', borderWidth: 1, backgroundColor: colors.surface },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
});
