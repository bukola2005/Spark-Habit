import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';

import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import Screen from '@/components/ui/Screen';
import { sampleFocusSessions, sampleHabits, sampleSeasonMarbles, sampleShelf } from '@/dev/sampleData';
import SparkMascot from '@/features/mascot/SparkMascot';
import JarIllustration from '@/features/progress/JarIllustration';
import MonthCalendar from '@/features/progress/MonthCalendar';
import WeeklyBars from '@/features/progress/WeeklyBars';
import { dayKey, daysBefore, mondayIndex } from '@/lib/dates';
import { formatDuration, secondsInMonth, secondsThisWeek } from '@/lib/focus';
import { colors, habitColors, radius, spacing } from '@/theme/tokens';

/**
 * Progress: how your effort is building up across ALL habits.
 * Layout follows the concept board's "Your Progress" screen, plus the
 * season shelf (decision D11) and a Spark Wrap teaser.
 *
 * PREVIEW: sample data.
 */

// Day colour by how many habits were done that day: one hue, light → dark
// (a "sequential" scale), from pale beige to Deep Olive.
const RAMP = ['#F1EAD2', '#DCE0B8', '#BFC58A', '#9DA360', '#6F7A3A', '#3C441B'];

function doneOn(key) {
  return sampleHabits.filter((h) => h.history.has(key) || (h.doneToday && key === dayKey(new Date()))).length;
}

function weeklyTotals(count = 12) {
  const today = new Date();
  const thisMonday = daysBefore(today, mondayIndex(today));
  const weeks = [];
  for (let w = count - 1; w >= 0; w--) {
    const monday = daysBefore(thisMonday, w * 7);
    let value = 0;
    for (let d = 0; d < 7; d++) {
      const day = daysBefore(monday, -d);
      if (day <= today) value += doneOn(dayKey(day));
    }
    const short = monday.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    weeks.push({ value, short, label: w === 0 ? 'This week' : `Week of ${short}` });
  }
  return weeks;
}

/** Spread a marble count across habit colours, for the shelf previews. */
function marblesFor(count) {
  return Array.from({ length: count }, (_, i) => sampleHabits[(i * 2 + Math.floor(i / 3)) % sampleHabits.length].color);
}

export default function ProgressScreen() {
  const today = new Date();
  const todayKey = dayKey(today);
  const seasonMarbles = [...sampleSeasonMarbles, ...sampleHabits.filter((h) => h.doneToday).map((h) => h.color)];
  // Every marble ever earned: this season's jar plus the jars on the shelf.
  const total = seasonMarbles.length + sampleShelf.reduce((sum, s) => sum + s.marbles, 0);
  let activeDays = 0;
  for (let d = 1; d <= today.getDate(); d++) {
    if (doneOn(dayKey(new Date(today.getFullYear(), today.getMonth(), d))) > 0) activeDays += 1;
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="calendar-outline" size={24} color={colors.text} />
          <AppText variant="title">Your Progress</AppText>
        </View>
        <Pressable style={styles.periodPill} accessibilityRole="button" accessibilityLabel="Period: this month">
          <AppText variant="caption" style={{ fontSize: 14 }}>
            This Month
          </AppText>
          <Ionicons name="chevron-down" size={14} color={colors.text} />
        </Pressable>
      </View>

      <Card style={styles.section}>
        <MonthCalendar
          size={40}
          dayStyle={(key, date) => {
            if (date > today && key !== todayKey) return { background: 'transparent', text: '#B9B39C' };
            const n = doneOn(key);
            return {
              background: RAMP[n],
              text: n >= 4 ? '#FFFFFF' : colors.text,
              label: `${n} of ${sampleHabits.length} habits`,
            };
          }}
        />
        <View style={styles.legend}>
          <AppText variant="caption" muted>
            Fewer habits
          </AppText>
          {RAMP.map((c) => (
            <View key={c} style={[styles.legendDot, { backgroundColor: c }]} />
          ))}
          <AppText variant="caption" muted>
            All
          </AppText>
        </View>
      </Card>

      <Card style={styles.stats}>
        <Stat icon="star" iconColor={colors.spark} value={total} label="Total Marbles" />
        <View style={styles.divider} />
        <Stat icon="flame" iconColor="#D06A3A" value={activeDays} label="Active Days" />
        <View style={styles.divider} />
        <Stat icon="trophy" iconColor={colors.spark} value="Growing" label="Milestone" small />
      </Card>

      <Card style={styles.section}>
        <AppText variant="heading">Progress Over Time</AppText>
        <WeeklyBars weeks={weeklyTotals()} />
      </Card>

      <FocusTime />

      <Card style={styles.section}>
        <View>
          <AppText variant="heading">Your shelf</AppText>
          <AppText variant="caption" muted>
            One jar per season. Full jars rest here, nothing is ever lost.
          </AppText>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
          <ShelfJar marbles={seasonMarbles} label="Oct – Dec" note={`${seasonMarbles.length} so far`} />
          {sampleShelf.map((s) => (
            <ShelfJar
              key={s.id}
              marbles={s.colors ?? marblesFor(s.marbles)}
              label={s.label}
              note={`${s.marbles} marbles`}
            />
          ))}
        </ScrollView>
      </Card>

      <View style={styles.tip}>
        <AppText style={styles.tipText}>
          Consistency is a superpower.{'\n'}You're doing amazing!{' '}
          <Ionicons name="heart" size={14} color={colors.primary} />
        </AppText>
        <SparkMascot size={78} />
      </View>

      <Link href="/wrap" asChild>
        <Pressable style={styles.wrapCard} accessibilityRole="link">
          <Ionicons name="sparkles" size={22} color={colors.spark} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong">Your Spark Wrap</AppText>
            <AppText variant="caption" muted>
              A look back at your year, ready at the end of December.
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
      </Link>

      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Preview with sample data.
      </AppText>
    </Screen>
  );
}

/** Time spent with the focus timer this month, per habit that uses it. */
function FocusTime() {
  const focusHabits = sampleHabits.filter((h) => h.focus);
  if (!focusHabits.length) return null;
  const month = secondsInMonth(sampleFocusSessions);
  const rows = focusHabits
    .map((h) => ({ habit: h, seconds: secondsInMonth(sampleFocusSessions, new Date(), h.id) }))
    .sort((a, b) => b.seconds - a.seconds);
  const most = Math.max(1, rows[0].seconds);
  return (
    <Card style={styles.section}>
      <View style={styles.focusHeader}>
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Focus time</AppText>
          <AppText variant="caption" muted>
            With the timer this month · {formatDuration(secondsThisWeek(sampleFocusSessions))} this week
          </AppText>
        </View>
        <AppText style={styles.focusTotal}>{formatDuration(month)}</AppText>
      </View>
      {rows.map(({ habit, seconds }) => (
        <View key={habit.id} style={styles.focusRow}>
          <Ionicons name={habit.icon} size={18} color={habitColors[habit.color]} />
          <AppText style={{ width: 96 }} numberOfLines={1}>
            {habit.name}
          </AppText>
          <View style={styles.focusTrack}>
            <View
              style={[
                styles.focusFill,
                { width: `${(seconds / most) * 100}%`, backgroundColor: habitColors[habit.color] },
              ]}
            />
          </View>
          <AppText variant="bodyStrong" style={styles.focusValue}>
            {formatDuration(seconds)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

function Stat({ icon, iconColor, value, label, small }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <AppText style={[styles.statValue, small && { fontSize: 18, lineHeight: 30 }]}>{value}</AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}

function ShelfJar({ marbles, label, note }) {
  return (
    <View style={styles.shelfItem}>
      <JarIllustration marbles={marbles} size={72} />
      <AppText variant="caption" style={{ fontFamily: 'Outfit_500Medium' }}>
        {label}
      </AppText>
      <AppText variant="caption" muted>
        {note}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: 8,
  },
  section: { gap: spacing.md },
  focusHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  focusTotal: { fontSize: 26, lineHeight: 32, fontFamily: 'Outfit_500Medium' },
  focusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  focusTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.background, overflow: 'hidden' },
  focusFill: { height: '100%', borderRadius: 4 },
  focusValue: { width: 64, textAlign: 'right' },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  legendDot: { width: 14, height: 14, borderRadius: 7 },
  stats: { flexDirection: 'row', paddingVertical: spacing.md, paddingHorizontal: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 26, lineHeight: 32, fontFamily: 'Outfit_500Medium' },
  divider: { width: 1, backgroundColor: colors.border },
  shelf: { gap: spacing.lg, paddingHorizontal: spacing.xs },
  shelfItem: { alignItems: 'center' },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
  },
  tipText: { flex: 1, color: colors.text },
  wrapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
});
