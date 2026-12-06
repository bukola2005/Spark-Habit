import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleSeasonMarbles } from '@/dev/sampleData';
import HabitRow from '@/features/habits/HabitRow';
import JarIllustration from '@/features/progress/JarIllustration';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Today (Home): the jar at the top, today's habits underneath.
 * Layout follows the AI concept board.
 *
 * PREVIEW: uses sample habits until Phase 3. Ticking a habit updates
 * the jar on screen but is not saved anywhere yet.
 */
export default function TodayScreen() {
  const [habits, setHabits] = useState(sampleHabits);
  const doneCount = habits.filter((h) => h.done).length;
  // One marble per completed habit today, on top of earlier days' marbles.
  const marbles = sampleSeasonMarbles + doneCount;

  function toggle(id) {
    setHabits((list) => list.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }

  return (
    <Screen>
      {/* Header: encouragement in the middle, reminders bell on the right */}
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <View style={styles.cheerPill}>
          <Ionicons name="heart" size={14} color={colors.heart} />
          <AppText variant="caption" style={styles.cheerText}>
            You're doing great!
          </AppText>
        </View>
        <Pressable
          style={styles.headerSide}
          accessibilityRole="button"
          accessibilityLabel="Reminders"
        >
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
        </Pressable>
      </View>

      {/* Jar + this season's count */}
      <View style={styles.jarSection}>
        <JarIllustration marbles={marbles} size={160} />
        <View style={styles.jarStats}>
          <AppText style={styles.bigNumber}>{marbles}</AppText>
          <AppText muted style={styles.statLabel}>
            marbles in your{'\n'}jar this season
          </AppText>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={14} color={colors.spark} />
            <AppText variant="caption" style={styles.badgeText}>
              Growing
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.smallStepPill}>
        <AppText variant="caption" style={styles.center}>
          Every small step fills your jar. ♡
        </AppText>
      </View>

      {/* Today's habits */}
      <View style={styles.sectionHeader}>
        <AppText variant="heading">
          Today's Habits{' '}
          <AppText variant="heading" muted>
            {doneCount}/{habits.length}
          </AppText>
        </AppText>
        <Link href="/habits/new" asChild>
          <Pressable style={styles.addLink} accessibilityRole="button">
            <Ionicons name="add" size={18} color={colors.primary} />
            <AppText variant="bodyStrong" style={{ color: colors.primary }}>
              Add
            </AppText>
          </Pressable>
        </Link>
      </View>

      <View style={styles.list}>
        {habits.map((h) => (
          <HabitRow key={h.id} {...h} onToggle={() => toggle(h.id)} />
        ))}
      </View>

      <AppText variant="caption" muted style={styles.center}>
        Preview with sample habits. Nothing is saved yet.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerSide: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cheerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  cheerText: { fontSize: 14 },
  jarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  jarStats: { gap: spacing.xs, alignItems: 'flex-start' },
  bigNumber: { fontSize: 52, lineHeight: 58, color: colors.text, fontFamily: 'Outfit_500Medium' },
  statLabel: { fontSize: 15, lineHeight: 20 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    backgroundColor: colors.sparkTint,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 14, color: colors.text },
  smallStepPill: {
    alignSelf: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    marginTop: -spacing.sm,
  },
  center: { textAlign: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addLink: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: spacing.xs },
  list: { gap: spacing.sm, marginTop: -spacing.sm },
});
