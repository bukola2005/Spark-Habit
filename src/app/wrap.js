import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleHabits, sampleSeasonPearls, sampleSeasonShells, sampleShelf } from '@/dev/sampleData';
import CoveKeeper from '@/features/mascot/CoveKeeper';
import { longestStreak } from '@/lib/habitStats';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Year in the Cove: the end-of-year look back (concept board, bottom right).
 * A LATER feature (Phase 10). This is a design preview only, and every
 * number here is calculated from the sample history, never invented.
 */
export default function WrapScreen() {
  const router = useRouter();
  const doneToday = sampleHabits.filter((h) => h.doneToday).length;
  // Same count as Progress: this season's pool plus every past season's.
  const showedUp = sampleSeasonShells.length + doneToday + sampleShelf.reduce((n, s) => n + s.shells, 0);
  const pearls = sampleSeasonPearls + sampleShelf.reduce((n, s) => n + s.pearls, 0);
  const allDays = new Set(sampleHabits.flatMap((h) => [...h.history]));
  const longest = Math.max(...sampleHabits.map((h) => longestStreak(h.history)));
  const top = [...sampleHabits].sort((a, b) => b.history.size - a.history.size)[0];
  const topShare = Math.round((top.history.size / 160) * 100);

  return (
    <Screen>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/progress'))}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={styles.back}
      >
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>

      <View style={styles.titleRow}>
        <Ionicons name="sparkles" size={30} color={colors.spark} />
        <View>
          <AppText variant="title">Your year in the cove</AppText>
          <AppText muted>A look back at your journey</AppText>
        </View>
      </View>

      <View style={styles.hero}>
        <View style={{ flex: 1, gap: 4 }}>
          <AppText variant="heading">You showed up</AppText>
          <AppText style={styles.heroNumber}>{showedUp} times!</AppText>
          <AppText variant="caption" muted>
            Across {allDays.size} different days.
          </AppText>
        </View>
        <CoveKeeper size={104} mood="happy" />
      </View>

      <View style={styles.stats}>
        <Stat icon="star" color={colors.spark} value={sampleHabits.length} label="Habits" />
        <Stat icon="flame" color={habitColors.coral} value={longest} label="Longest streak" />
        <Stat icon="ellipse" color="#B9AECB" value={pearls} label={pearls === 1 ? 'Pearl' : 'Pearls'} />
      </View>

      <View style={styles.topCard}>
        <View style={styles.topHeader}>
          <AppText variant="heading">Your top habit</AppText>
          <Ionicons name="trophy" size={20} color={colors.spark} />
        </View>
        <View style={styles.topRow}>
          <View style={[styles.topIcon, { backgroundColor: `${habitColors[top.color]}26` }]}>
            <Ionicons name={top.icon} size={24} color={habitColors[top.color]} />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <AppText variant="bodyStrong">{top.name}</AppText>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${topShare}%`, backgroundColor: habitColors[top.color] }]} />
            </View>
            <AppText variant="caption" muted>
              Done on {topShare}% of days
            </AppText>
          </View>
        </View>
      </View>

      <Pressable accessibilityRole="button" style={styles.cta}>
        <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
          Relive Your Year
        </AppText>
        <Ionicons name="sparkles" size={18} color={colors.spark} />
      </Pressable>
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Preview of a later feature, using sample data.
      </AppText>
    </Screen>
  );
}

function Stat({ icon, color, value, label }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={20} color={color} />
      <AppText style={styles.statValue}>{value}</AppText>
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: -spacing.sm },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingRight: spacing.sm,
  },
  heroNumber: { fontSize: 34, lineHeight: 40, fontFamily: 'Fraunces_600SemiBold' },
  stats: { flexDirection: 'row', gap: spacing.sm + 4 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    ...shadow,
  },
  statValue: { fontSize: 26, lineHeight: 32, fontFamily: 'Fraunces_600SemiBold' },
  topCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow,
  },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  topIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  cta: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: 56,
    borderRadius: radius.pill,
    marginHorizontal: spacing.lg,
  },
});
