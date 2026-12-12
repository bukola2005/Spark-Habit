import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import Screen from '@/components/ui/Screen';
import { sampleCycles, sampleFocusSessions, sampleHabit, sampleMemories } from '@/dev/sampleData';
import PhotoTile from '@/features/memories/PhotoTile';
import MonthCalendar from '@/features/progress/MonthCalendar';
import StreakRing from '@/features/progress/StreakRing';
import { dayKey } from '@/lib/dates';
import { formatDuration, secondsThisWeek, sessionsToday, totalSeconds } from '@/lib/focus';
import { currentStreak, doneThisWeek, longestStreak } from '@/lib/habitStats';
import { colors, habitColors, radius, spacing } from '@/theme/tokens';

/**
 * One habit's own page: streak, this month, memories, and the main action.
 * Layout follows the concept board's "Exercise" screen.
 *
 * PREVIEW: sample data; "Mark as Done" updates the screen only.
 */
export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const habit = sampleHabit(id);
  const cycle = sampleCycles[habit.id];
  const memories = sampleMemories[habit.id] ?? [];
  const color = habitColors[habit.color];
  const todayKey = dayKey(new Date());

  const [done, setDone] = useState(habit.doneToday);
  const doneKeys = new Set(habit.history);
  if (done) doneKeys.add(todayKey);

  const streak = currentStreak(doneKeys);

  function back() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <Screen
      footer={
        <Pressable
          onPress={() => setDone((d) => !d)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.mainButton, done && styles.mainButtonDone, pressed && { opacity: 0.9 }]}
        >
          <AppText variant="bodyStrong" style={{ color: done ? colors.primary : colors.onPrimary }}>
            {done ? 'Done today · tap to undo' : 'Mark as Done'}
          </AppText>
          <Ionicons name="checkmark-circle" size={22} color={done ? colors.primary : colors.primarySoft} />
        </Pressable>
      }
    >
      <View style={styles.topBar}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={styles.roundButton}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="More options" style={styles.roundButton}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <View style={[styles.bigIcon, { backgroundColor: `${color}2E` }]}>
          <Ionicons name={habit.icon.replace('-outline', '')} size={46} color={color} />
        </View>
        <AppText variant="display">{habit.name}</AppText>
        <View style={styles.subtitle}>
          <AppText muted>{habit.description}</AppText>
          <Ionicons name="sparkles" size={14} color={colors.spark} />
        </View>
      </View>

      <View style={styles.streakRow}>
        <StreakRing value={streak} progress={cycle.day / cycle.length} color={color} />
        <View style={styles.streakText}>
          <AppText variant="heading">Your current{'\n'}streak</AppText>
          <AppText variant="caption" muted>
            Day {cycle.day} of {cycle.length}
            {'\n'}
            {cycle.label} cycle
          </AppText>
        </View>
      </View>

      <View style={styles.cheer}>
        <AppText variant="bodyStrong" style={styles.center}>
          {done ? "Today's marble is in your jar " : "Keep going! You're on track "}
        </AppText>
        <Ionicons name="heart" size={16} color={colors.primary} />
      </View>

      {habit.focus ? <FocusCard habit={habit} color={color} /> : null}

      <Card style={styles.stats}>
        <Stat value={doneThisWeek(doneKeys)} suffix="/7" label="This week" />
        <View style={styles.divider} />
        <Stat value={longestStreak(doneKeys)} label="Longest streak" />
        <View style={styles.divider} />
        <Stat value={doneKeys.size} label="Marbles" />
      </Card>

      <Card style={styles.section}>
        <AppText variant="heading">
          {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </AppText>
        <MonthCalendar
          size={38}
          dayStyle={(key, date) => {
            if (date > new Date() && key !== todayKey) return { background: 'transparent', text: '#B9B39C' };
            return doneKeys.has(key)
              ? { background: color, text: '#FFFFFF', label: 'done' }
              : { background: `${color}1F`, text: colors.text };
          }}
        />
      </Card>

      <View style={styles.sectionHeader}>
        <AppText variant="heading">Memories</AppText>
        <Link href={`/memories/${habit.id}`} asChild>
          <Pressable style={styles.seeAll} accessibilityRole="link">
            <AppText variant="caption" style={{ color: colors.primary, fontSize: 14 }}>
              See all
            </AppText>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} />
          </Pressable>
        </Link>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.memoryRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Add a memory" style={styles.addMemory}>
          <Ionicons name="camera-outline" size={26} color={colors.primary} />
          <AppText variant="caption" style={{ color: colors.primary }}>
            Add
          </AppText>
        </Pressable>
        {memories.map((m, i) => (
          <PhotoTile key={m.id} color={habit.color} icon={habit.icon} seed={i} style={styles.memoryTile} />
        ))}
      </ScrollView>
      <AppText variant="caption" muted style={styles.center}>
        Preview with sample data. Photos are stand-ins.
      </AppText>
    </Screen>
  );
}

function Stat({ value, suffix = '', label }) {
  return (
    <View style={styles.stat}>
      <AppText style={styles.statValue}>
        {value}
        <AppText muted>{suffix}</AppText>
      </AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}

/** Focus timer summary: today's sessions against the goal, time this week, and the start button. */
function FocusCard({ habit, color }) {
  const { focus } = habit;
  const today = sessionsToday(sampleFocusSessions, habit.id);
  return (
    <Card style={styles.focusCard}>
      <View style={styles.focusTop}>
        <View style={[styles.focusIcon, { backgroundColor: `${color}26` }]}>
          <Ionicons name="hourglass-outline" size={20} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">Focus timer</AppText>
          <AppText variant="caption" muted>
            {focus.goal} × {focus.minutes} min a day ·{' '}
            {today >= focus.goal ? 'goal reached today' : `${today} of ${focus.goal} done today`}
          </AppText>
        </View>
      </View>
      <View style={styles.focusStats}>
        <View style={styles.focusStat}>
          <AppText variant="bodyStrong">{formatDuration(secondsThisWeek(sampleFocusSessions, habit.id))}</AppText>
          <AppText variant="caption" muted>
            this week
          </AppText>
        </View>
        <View style={styles.focusStat}>
          <AppText variant="bodyStrong">{formatDuration(totalSeconds(sampleFocusSessions, habit.id))}</AppText>
          <AppText variant="caption" muted>
            in total
          </AppText>
        </View>
        <Link href={`/habits/${habit.id}/focus`} asChild>
          <Pressable style={StyleSheet.flatten([styles.focusButton, { backgroundColor: color }])} accessibilityRole="button">
            <Ionicons name="play" size={18} color={colors.onPrimary} />
            <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
              Start focus
            </AppText>
          </Pressable>
        </Link>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  focusCard: { gap: spacing.md },
  focusTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  focusIcon: { width: 40, height: 40, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center' },
  focusStats: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  focusStat: { gap: 0 },
  focusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 48,
    borderRadius: radius.pill,
  },
  topBar: { flexDirection: 'row', justifyContent: 'space-between' },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: { alignItems: 'center', gap: spacing.xs, marginTop: -spacing.md },
  bigIcon: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streakRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  streakText: { gap: spacing.sm },
  cheer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm + 2,
  },
  center: { textAlign: 'center' },
  stats: { flexDirection: 'row', paddingVertical: spacing.md, paddingHorizontal: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 26, lineHeight: 32, fontFamily: 'Outfit_500Medium' },
  divider: { width: 1, backgroundColor: colors.border },
  section: { gap: spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4 },
  memoryRow: { gap: spacing.sm + 2 },
  addMemory: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  memoryTile: { width: 88, height: 88 },
  mainButton: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  mainButtonDone: { backgroundColor: colors.primaryTint, borderWidth: 1.5, borderColor: colors.primarySoft },
});
