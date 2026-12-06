import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleMemories } from '@/dev/sampleData';
import PhotoTile from '@/features/memories/PhotoTile';
import { colors, habitColors, radius, spacing } from '@/theme/tokens';

/**
 * Memories: one row per habit, swiped sideways (like the "Stories"
 * reference). Each habit keeps its own collection; nothing is mixed
 * into one big gallery. Tapping a habit opens its dated timeline.
 *
 * PREVIEW: sample memories with stand-in photo tiles.
 */
export default function MemoriesScreen() {
  return (
    <Screen>
      <View>
        <AppText variant="title">Memories</AppText>
        <AppText muted>The moments behind your marbles.</AppText>
      </View>

      {sampleHabits.map((habit) => {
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
      })}

      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Preview: photos are stand-ins. Your real photos stay private.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
