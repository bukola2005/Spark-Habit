import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs } from 'react-native-svg';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabit, sampleHabits, sampleSeasonLog, sampleSeasonPearls } from '@/dev/sampleData';
import Shell, { ShellGradients } from '@/features/pool/Shell';
import TidePool, { visibleIndices } from '@/features/pool/TidePool';
import useSvgId from '@/lib/useSvgId';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Inside your tide pool: every shell is one day you did one habit, and
 * every pearl a day you did them all. Tap a shell (or pick one at random)
 * to see which habit and which day it came from, plus a breakdown of
 * what the pool is made of.
 *
 * PREVIEW: sample data until Phase 3.
 */
export default function PoolScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const uid = useSvgId();
  const { width } = useWindowDimensions();
  const poolSize = Math.min(width, 720) - spacing.lg * 2;

  // This season's shells, plus today's ticks.
  const log = useMemo(() => {
    const today = new Date();
    const todays = sampleHabits.filter((h) => h.doneToday).map((h) => ({ habitId: h.id, color: h.color, date: today }));
    return [...sampleSeasonLog, ...todays];
  }, []);
  const colorsList = useMemo(() => log.map((m) => m.color), [log]);

  const shell = selected == null ? null : log[selected];
  const habit = shell ? sampleHabit(shell.habitId) : null;

  // How many shells each habit added, biggest first.
  const breakdown = sampleHabits
    .map((h) => ({ habit: h, count: log.filter((m) => m.habitId === h.id).length }))
    .sort((a, b) => b.count - a.count);

  function pickRandom() {
    // Only shells you can see in the pool, so the ring can show it.
    const visible = visibleIndices(log.length);
    setSelected(visible[Math.floor(Math.random() * visible.length)]);
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.iconButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      </View>

      <View style={{ gap: 2 }}>
        <AppText variant="title">Inside your tide pool</AppText>
        <AppText muted>
          Oct – Dec · {log.length} shells and {sampleSeasonPearls} pearls. Each shell is a day you showed up; each
          pearl, a day you did everything.
        </AppText>
      </View>

      <View style={styles.poolWrap}>
        <TidePool
          shells={colorsList}
          pearls={sampleSeasonPearls}
          size={poolSize}
          selected={selected}
          onShellPress={setSelected}
        />
      </View>

      <View style={styles.detail}>
        {shell ? (
          <>
            <Svg width={64} height={64} viewBox="0 0 64 64">
              <Defs>
                <ShellGradients uid={uid} />
              </Defs>
              <Shell x={32} y={30} r={24} tone={shell.color} uid={uid} shine />
            </Svg>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.habitLine}>
                <Ionicons name={habit.icon} size={18} color={habitColors[habit.color]} />
                <AppText variant="heading">{habit.name}</AppText>
              </View>
              <AppText muted>
                {shell.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
              </AppText>
              <AppText variant="caption" muted>
                Shell {selected + 1} of {log.length}
              </AppText>
            </View>
            <Link href={`/habits/${habit.id}`} asChild>
              <Pressable style={styles.iconButton} accessibilityRole="button" accessibilityLabel={`Open ${habit.name}`}>
                <Ionicons name="chevron-forward" size={20} color={colors.text} />
              </Pressable>
            </Link>
          </>
        ) : (
          <>
            <Ionicons name="hand-left-outline" size={22} color={colors.textMuted} />
            <AppText muted style={{ flex: 1 }}>
              Tap any shell to see which habit and which day it came from.
            </AppText>
          </>
        )}
      </View>

      <Pressable onPress={pickRandom} accessibilityRole="button" style={styles.randomButton}>
        <Ionicons name="shuffle" size={20} color={colors.onPrimary} />
        <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
          Pick a random shell
        </AppText>
      </Pressable>

      <View style={styles.card}>
        <AppText variant="heading">What's in your pool</AppText>
        {breakdown.map(({ habit: h, count }) => (
          <View key={h.id} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: habitColors[h.color] }]} />
            <AppText style={{ flex: 1 }}>{h.name}</AppText>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${(count / breakdown[0].count) * 100}%`, backgroundColor: habitColors[h.color] },
                ]}
              />
            </View>
            <AppText variant="bodyStrong" style={styles.count}>
              {count}
            </AppText>
          </View>
        ))}
      </View>

      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Preview with sample data.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  poolWrap: { alignItems: 'center' },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 96,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  habitLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  randomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    minHeight: 52,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 12, height: 12, borderRadius: 6 },
  track: { width: 90, height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  count: { width: 32, textAlign: 'right' },
});
