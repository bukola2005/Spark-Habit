import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';

import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleSeasonPearls, sampleSeasonShells, sampleShelf } from '@/dev/sampleData';
import CoveKeeper from '@/features/mascot/CoveKeeper';
import TidePool from '@/features/pool/TidePool';
import MonthCalendar from '@/features/progress/MonthCalendar';
import WeeklyBars from '@/features/progress/WeeklyBars';
import { dayKey, daysBefore, mondayIndex } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Progress: how your effort is building up across ALL habits.
 * Layout follows the concept board's "Your Progress" screen, plus the
 * season shelf (decision D11) and a Year in the Cove teaser.
 *
 * PREVIEW: sample data.
 */

// Day colour by how many habits were done that day: one hue, light → dark
// (a "sequential" scale), from pale water to deep sea.
const RAMP = ['#EAF3F8', '#C7E2F3', '#8EC6EA', '#4DA3DB', '#1474BC', '#00467F'];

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

export default function ProgressScreen() {
  const today = new Date();
  const todayKey = dayKey(today);
  const seasonShells = [...sampleSeasonShells, ...sampleHabits.filter((h) => h.doneToday).map((h) => h.color)];
  // Every shell ever collected: this season's pool plus past seasons'.
  const total = seasonShells.length + sampleShelf.reduce((sum, s) => sum + s.shells, 0);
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
            if (date > today && key !== todayKey) return { background: 'transparent', text: '#A7B4BD' };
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
        <Stat icon="star" iconColor={colors.spark} value={total} label="Total shells" />
        <View style={styles.divider} />
        <Stat icon="flame" iconColor={colors.heart} value={activeDays} label="Active Days" />
        <View style={styles.divider} />
        <Stat icon="trophy" iconColor={colors.spark} value="Growing" label="Milestone" small />
      </Card>

      <Card style={styles.section}>
        <AppText variant="heading">Progress Over Time</AppText>
        <WeeklyBars weeks={weeklyTotals()} />
      </Card>

      <Card style={styles.section}>
        <View>
          <AppText variant="heading">Your seasons</AppText>
          <AppText variant="caption" muted>
            One tide pool per season. Past pools stay here; nothing is ever lost.
          </AppText>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
          <SeasonPool
            shells={seasonShells}
            pearls={sampleSeasonPearls}
            label="Oct – Dec"
            note={`${seasonShells.length} so far`}
          />
          {sampleShelf.map((s) => (
            <SeasonPool
              key={s.id}
              shells={s.colors}
              pearls={s.pearls}
              label={s.label}
              note={`${s.shells} shells\n${s.pearls} pearls`}
            />
          ))}
        </ScrollView>
      </Card>

      <View style={styles.tip}>
        <AppText style={styles.tipText}>
          Consistency is a superpower.{'\n'}You're doing amazing!{' '}
          <Ionicons name="heart" size={14} color={colors.primary} />
        </AppText>
        <CoveKeeper size={78} variant="face" />
      </View>

      <Link href="/wrap" asChild>
        <Pressable style={styles.wrapCard} accessibilityRole="link">
          <Ionicons name="sparkles" size={22} color={colors.spark} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong">Your year in the cove</AppText>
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

function SeasonPool({ shells, pearls, label, note }) {
  return (
    <View style={styles.shelfItem}>
      <TidePool shells={shells} pearls={pearls} size={136} />
      <AppText variant="caption" style={{ fontFamily: 'Outfit_500Medium' }}>
        {label}
      </AppText>
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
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
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  legendDot: { width: 14, height: 14, borderRadius: 7 },
  stats: { flexDirection: 'row', paddingVertical: spacing.md, paddingHorizontal: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 26, lineHeight: 32, fontFamily: 'Fraunces_600SemiBold' },
  divider: { width: 1, backgroundColor: colors.border },
  shelf: { gap: spacing.md, paddingRight: spacing.lg },
  shelfItem: { alignItems: 'center', width: 136 },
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
