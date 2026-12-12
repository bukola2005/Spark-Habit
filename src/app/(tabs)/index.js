import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleFocusSessions, sampleHabits, sampleSeasonMarbles } from '@/dev/sampleData';
import HabitCard from '@/features/habits/HabitCard';
import SparkMascot from '@/features/mascot/SparkMascot';
import JarIllustration from '@/features/progress/JarIllustration';
import { dayKey } from '@/lib/dates';
import { sessionsToday } from '@/lib/focus';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Home: the jar at the top, then one HabitKit-style card per habit.
 *
 * PREVIEW: uses sample habits until Phase 3. Ticking a habit updates the
 * card, the grid and the jar on screen, but nothing is saved yet.
 */
export default function HomeScreen() {
  // `/?empty=1` previews the very first day, before any habit exists.
  const { empty } = useLocalSearchParams();
  const habits = empty ? [] : sampleHabits;
  const earlier = empty ? [] : sampleSeasonMarbles;
  const todayKey = dayKey(new Date());
  // Habits ticked today, IN THE ORDER they were ticked, so the newest
  // marble (the one that drops in) is always the habit you just ticked.
  const [tickedToday, setTickedToday] = useState(() => habits.filter((h) => h.doneToday).map((h) => h.id));
  const doneToday = Object.fromEntries(tickedToday.map((id) => [id, true]));
  const doneCount = tickedToday.length;

  // Earlier marbles, plus one in the habit's colour for each tick today.
  const marbles = useMemo(
    () => [...earlier, ...tickedToday.map((id) => habits.find((h) => h.id === id).color)],
    [tickedToday, earlier, habits],
  );

  function toggle(id) {
    setTickedToday((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }

  /** History including today's tick, so the grid and streak update live. */
  function historyFor(habit) {
    const keys = new Set(habit.history);
    if (doneToday[habit.id]) keys.add(todayKey);
    return keys;
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <View style={styles.cheerPill}>
          <Ionicons name="heart" size={14} color={colors.heart} />
          <AppText variant="caption" style={styles.cheerText}>
            {habits.length ? "You're doing great!" : 'Welcome to Spark Habit'}
          </AppText>
        </View>
        <Pressable style={styles.headerSide} accessibilityRole="button" accessibilityLabel="Reminders">
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.jarSection}>
        <Link href={empty ? '/' : '/jar'} asChild>
          <Pressable accessibilityRole="button" accessibilityLabel="Look inside your jar">
            <JarIllustration marbles={marbles} size={150} animateDrops />
          </Pressable>
        </Link>
        <View style={styles.jarStats}>
          <AppText style={styles.bigNumber}>{marbles.length}</AppText>
          <AppText muted style={styles.statLabel}>
            marbles in your{'\n'}jar this season
          </AppText>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={14} color={colors.spark} />
            <AppText variant="caption" style={styles.badgeText}>
              {marbles.length ? 'Growing' : 'Just starting'}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.smallStepPill}>
        <AppText variant="caption" style={styles.center}>
          {habits.length ? 'Tap the jar to see what’s inside ♡' : 'Every small step fills your jar. ♡'}
        </AppText>
      </View>

      <View style={styles.sectionHeader}>
        <AppText variant="heading">
          Today's Habits{' '}
          <AppText variant="heading" muted>
            {doneCount}/{habits.length}
          </AppText>
        </AppText>
        <Link href="/habits/new" asChild>
          <Pressable style={styles.addButton} accessibilityRole="button" accessibilityLabel="Add a habit">
            <Ionicons name="add" size={22} color={colors.onPrimary} />
          </Pressable>
        </Link>
      </View>

      {habits.length === 0 ? (
        <View style={styles.emptyCard}>
          <SparkMascot size={96} />
          <AppText variant="heading" style={styles.center}>
            Your jar is waiting for its first marble
          </AppText>
          <AppText muted style={styles.center}>
            Start with one habit. Every time you do it, a marble drops in.
          </AppText>
          <Link href="/habits/new" asChild>
            <Pressable style={styles.emptyButton} accessibilityRole="button">
              <Ionicons name="add" size={20} color={colors.onPrimary} />
              <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
                Add your first habit
              </AppText>
            </Pressable>
          </Link>
        </View>
      ) : null}

      <View style={styles.list}>
        {habits.map((h) => (
          <HabitCard
            key={h.id}
            habit={h}
            doneKeys={historyFor(h)}
            done={doneToday[h.id]}
            onToggle={() => toggle(h.id)}
            focusToday={sessionsToday(sampleFocusSessions, h.id)}
          />
        ))}
      </View>

      {habits.length > 0 ? (
        <AppText variant="caption" muted style={styles.center}>
          Preview with sample habits. Nothing is saved yet.
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerSide: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cheerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  cheerText: { fontSize: 14 },
  jarSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  jarStats: { gap: spacing.xs, alignItems: 'flex-start' },
  bigNumber: { fontSize: 52, lineHeight: 58, fontFamily: 'Outfit_500Medium' },
  statLabel: { fontSize: 15, lineHeight: 20 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    backgroundColor: colors.sparkTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 14 },
  smallStepPill: {
    alignSelf: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    marginTop: -spacing.sm,
  },
  center: { textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    marginTop: spacing.sm,
  },
  list: { gap: spacing.md - 4, marginTop: -spacing.sm },
});
