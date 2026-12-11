import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleSeasonPearls, sampleSeasonShells } from '@/dev/sampleData';
import HabitCard from '@/features/habits/HabitCard';
import CoveKeeper from '@/features/mascot/CoveKeeper';
import TidePool from '@/features/pool/TidePool';
import WeekStrip from '@/features/today/WeekStrip';
import { dayKey, daysBefore, mondayIndex } from '@/lib/dates';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Home ("Today"): this week at a glance, the tide pool where every
 * completed habit leaves a shell, then one card per habit.
 *
 * PREVIEW: uses sample habits until Phase 3. Ticking a habit updates the
 * card, the grid, the week strip and the pool on screen, but nothing is saved yet.
 */
export default function HomeScreen() {
  // `/?empty=1` previews the very first day, before any habit exists.
  const { empty } = useLocalSearchParams();
  const habits = empty ? [] : sampleHabits;
  const earlier = empty ? [] : sampleSeasonShells;
  const { width } = useWindowDimensions();
  const poolSize = Math.min(Math.min(width, 720) - spacing.lg * 4, 360);
  const todayKey = dayKey(new Date());
  // Habits ticked today, IN THE ORDER they were ticked, so the newest
  // shell (the one that sinks in) is always the habit you just ticked.
  const [tickedToday, setTickedToday] = useState(() => habits.filter((h) => h.doneToday).map((h) => h.id));
  const doneToday = Object.fromEntries(tickedToday.map((id) => [id, true]));
  const doneCount = tickedToday.length;

  // Earlier shells, plus one in the habit's colour for each tick today.
  const shells = useMemo(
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

  // This week, Monday to Sunday, for the strip at the top.
  const week = useMemo(() => {
    const today = new Date();
    const monday = daysBefore(today, mondayIndex(today));
    return Array.from({ length: 7 }, (_, i) => {
      const date = daysBefore(monday, -i);
      const key = dayKey(date);
      const isToday = key === todayKey;
      const done = isToday ? doneCount : habits.filter((h) => h.history.has(key)).length;
      return {
        key,
        date,
        isToday,
        isFuture: date > today && !isToday,
        fraction: habits.length ? done / habits.length : 0,
      };
    });
  }, [habits, doneCount, todayKey]);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="title" accessibilityRole="header">
            Today
          </AppText>
          <AppText muted>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </AppText>
        </View>
        <Pressable style={styles.headerButton} accessibilityRole="button" accessibilityLabel="Reminders">
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
        </Pressable>
      </View>

      <WeekStrip days={week} />

      {habits.length ? (
        <Link href="/pool" asChild>
          <Pressable style={styles.poolCard} accessibilityRole="button" accessibilityLabel="Look inside your tide pool">
            <View style={styles.poolHeader}>
              <View style={{ flex: 1 }}>
                <AppText variant="heading">Your tide pool</AppText>
                <AppText variant="caption" muted>
                  Oct – Dec season · tap to look inside
                </AppText>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>
            <View style={styles.poolArt}>
              <TidePool shells={shells} pearls={sampleSeasonPearls} size={poolSize} animateDrops />
            </View>
            <View style={styles.poolStats}>
              <View style={styles.poolStat}>
                <AppText style={styles.bigNumber}>{shells.length}</AppText>
                <AppText variant="caption" muted>
                  shells this season
                </AppText>
              </View>
              <View style={styles.poolDivider} />
              <View style={styles.poolStat}>
                <AppText style={styles.bigNumber}>{sampleSeasonPearls}</AppText>
                <AppText variant="caption" muted>
                  pearls · days you did it all
                </AppText>
              </View>
            </View>
          </Pressable>
        </Link>
      ) : null}

      {habits.length ? (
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
      ) : null}

      {habits.length === 0 ? (
        <View style={styles.emptyCard}>
          <CoveKeeper size={130} mood="happy" />
          <AppText variant="heading" style={styles.center}>
            Your tide pool is waiting for its first shell
          </AppText>
          <AppText muted style={styles.center}>
            Start with one habit. Every time you do it, a shell washes in.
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
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  poolCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow,
  },
  poolHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  poolArt: { alignItems: 'center' },
  poolStats: {
    flexDirection: 'row',
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
  },
  poolStat: { flex: 1, alignItems: 'center' },
  poolDivider: { width: 1, backgroundColor: '#C7DDEC' },
  bigNumber: { fontSize: 28, lineHeight: 34, fontFamily: 'Fraunces_600SemiBold', color: colors.primary },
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
