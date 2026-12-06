import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabit, sampleMemories } from '@/dev/sampleData';
import PhotoTile from '@/features/memories/PhotoTile';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * One habit's memories as a timeline (like the "Visiting Philly" and
 * "Leaves" references): newest first, each moment with its date, photos,
 * caption and time.
 */
export default function MemoryTimelineScreen() {
  const { habitId } = useLocalSearchParams();
  const router = useRouter();
  const habit = sampleHabit(habitId);
  const memories = sampleMemories[habit.id] ?? [];
  const color = habitColors[habit.color];

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/memories'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.roundButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Add a memory" style={[styles.roundButton, styles.add]}>
          <Ionicons name="add" size={24} color={colors.onPrimary} />
        </Pressable>
      </View>

      <View>
        <AppText variant="display">{habit.name}</AppText>
        <AppText muted>
          {memories.length} {memories.length === 1 ? 'moment' : 'moments'} kept
        </AppText>
      </View>

      <View style={styles.timeline}>
        <View style={[styles.line, { backgroundColor: `${color}55` }]} />
        {memories.map((m, i) => (
          <View key={m.id} style={styles.entry}>
            <View style={styles.dateRow}>
              <View style={[styles.dot, { backgroundColor: color }]} />
              <AppText variant="bodyStrong" style={{ color: colors.textMuted }}>
                {m.date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
              </AppText>
            </View>
            <View style={styles.card}>
              <Photos count={m.photos} habit={habit} seed={i} />
              <AppText>{m.caption}</AppText>
              <AppText variant="caption" muted>
                {m.date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
              </AppText>
            </View>
          </View>
        ))}
        {memories.length ? (
          <View style={styles.dateRow}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <AppText variant="bodyStrong" style={{ color: colors.textMuted }}>
              Your first moment.
            </AppText>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

/** 1 photo: one wide image. 2: side by side. 3+: one big, two stacked. */
function Photos({ count, habit, seed }) {
  const tile = (i, style) => (
    <PhotoTile key={i} color={habit.color} icon={habit.icon} seed={seed + i} style={style} />
  );
  if (count >= 3) {
    return (
      <View style={styles.photos}>
        {tile(0, { flex: 2, height: 176 })}
        <View style={{ flex: 1, gap: 6 }}>
          {tile(1, { flex: 1 })}
          {tile(2, { flex: 1 })}
        </View>
      </View>
    );
  }
  if (count === 2) {
    return <View style={styles.photos}>{[tile(0, { flex: 1, height: 150 }), tile(1, { flex: 1, height: 150 })]}</View>;
  }
  return tile(0, { height: 180 });
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundButton: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  add: { backgroundColor: colors.primary },
  timeline: { gap: spacing.lg, paddingLeft: spacing.xs },
  line: { position: 'absolute', left: 9, top: 10, bottom: 10, width: 2, borderRadius: 1 },
  entry: { gap: spacing.sm },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dot: { width: 12, height: 12, borderRadius: 6, marginLeft: 4 },
  card: {
    marginLeft: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm + 4,
    gap: spacing.sm,
    ...shadow,
  },
  photos: { flexDirection: 'row', gap: 6 },
});
