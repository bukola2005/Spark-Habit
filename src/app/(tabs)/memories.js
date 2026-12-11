import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleMemories } from '@/dev/sampleData';
import PhotoCalendar from '@/features/memories/PhotoCalendar';
import PhotoTile from '@/features/memories/PhotoTile';
import { dayKey } from '@/lib/dates';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Memories, two ways to look:
 * - Calendar: a photo diary. Each day with a moment shows its photo.
 * - Habits: one row per habit, swiped sideways. Each habit keeps its own
 *   collection; tapping a habit opens its dated timeline.
 *
 * PREVIEW: sample memories with stand-in photo tiles.
 */
export default function MemoriesScreen() {
  const [view, setView] = useState('calendar');
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Each day's first moment (and how many that day had), across habits.
  const days = useMemo(() => {
    const out = {};
    for (const habit of sampleHabits) {
      for (const m of sampleMemories[habit.id] ?? []) {
        const key = dayKey(m.date);
        if (out[key]) out[key].count += 1;
        else out[key] = { habit, count: 1 };
      }
    }
    return out;
  }, []);
  const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const canGoForward = month < thisMonth;
  const momentsThisMonth = Object.entries(days)
    .filter(([key]) => key.startsWith(dayKey(month).slice(0, 7)))
    .reduce((n, [, d]) => n + d.count, 0);

  function shiftMonth(by) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + by, 1));
  }

  return (
    <Screen>
      <View>
        <AppText variant="title">Memories</AppText>
        <AppText muted>The moments behind your shells.</AppText>
      </View>

      <View style={styles.toggle} accessibilityRole="tablist">
        {[
          ['calendar', 'Calendar', 'calendar-outline'],
          ['habits', 'Habits', 'albums-outline'],
        ].map(([key, label, icon]) => {
          const active = view === key;
          return (
            <Pressable
              key={key}
              onPress={() => setView(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.toggleItem, active && styles.toggleActive]}
            >
              <Ionicons name={icon} size={16} color={active ? colors.onPrimary : colors.textMuted} />
              <AppText variant="bodyStrong" style={{ color: active ? colors.onPrimary : colors.textMuted }}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {view === 'calendar' ? (
        <View style={styles.calendarCard}>
          <View style={styles.monthRow}>
            <Pressable
              onPress={() => shiftMonth(-1)}
              style={styles.monthButton}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <AppText variant="heading">
                {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              </AppText>
              <AppText variant="caption" muted>
                {momentsThisMonth === 1 ? '1 moment' : `${momentsThisMonth} moments`}
              </AppText>
            </View>
            <Pressable
              onPress={() => canGoForward && shiftMonth(1)}
              disabled={!canGoForward}
              style={[styles.monthButton, !canGoForward && { opacity: 0.3 }]}
              accessibilityRole="button"
              accessibilityLabel="Next month"
            >
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </Pressable>
          </View>
          <PhotoCalendar month={month} days={days} />
        </View>
      ) : null}

      {view === 'habits'
        ? sampleHabits.map((habit) => {
            const memories = sampleMemories[habit.id] ?? [];
            const color = habitColors[habit.color];
            return (
              <View key={habit.id} style={styles.group}>
                <Link href={`/memories/${habit.id}`} asChild>
                  <Pressable style={styles.groupHeader} accessibilityRole="link">
                    <View style={[styles.iconTile, { backgroundColor: `${color}26` }]}>
                      <Ionicons name={habit.icon} size={18} color={color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong">{habit.name}</AppText>
                      <AppText variant="caption" muted>
                        {memories.length === 1 ? '1 moment' : `${memories.length} moments`}
                      </AppText>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  </Pressable>
                </Link>

                {memories.length ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                    {memories.map((m, i) => (
                      <View key={m.id} style={styles.item}>
                        <PhotoTile color={habit.color} icon={habit.icon} seed={i} style={styles.photo} />
                        <AppText variant="caption" numberOfLines={1} style={styles.captionTitle}>
                          {habit.name}
                        </AppText>
                        <AppText variant="caption" muted>
                          {m.date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                        </AppText>
                      </View>
                    ))}
                  </ScrollView>
                ) : (
                  <View style={styles.empty}>
                    <Ionicons name="camera-outline" size={20} color={colors.textMuted} />
                    <AppText variant="caption" muted style={{ flex: 1 }}>
                      No moments yet. Add a photo from {habit.name}'s page whenever you like.
                    </AppText>
                  </View>
                )}
              </View>
            );
          })
        : null}

      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Preview: photos are stand-ins. Your real photos stay private.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
  },
  toggleItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: radius.pill,
  },
  toggleActive: { backgroundColor: colors.primary },
  calendarCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadow,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center' },
  monthButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  group: { gap: spacing.sm + 4 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  iconTile: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  row: { gap: spacing.sm + 4, paddingRight: spacing.lg },
  item: { width: 132, gap: 2 },
  photo: { width: 132, height: 170, marginBottom: 6 },
  captionTitle: { fontFamily: 'Outfit_500Medium', color: colors.text },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
});
