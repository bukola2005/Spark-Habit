import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Leaves from '@/components/ui/Leaves';
import Screen from '@/components/ui/Screen';
import SparkMascot from '@/features/mascot/SparkMascot';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Welcome: the first screen a new user sees. Follows the concept board:
 * the name (our logo for now), the tagline, Spark, and one clear action.
 * "Get Started" will begin Google sign-in in Phase 2.
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen scroll={false}>
      <Leaves />
      <View style={styles.top}>
        <View>
          <AppText style={styles.wordmark}>Spark</AppText>
          <AppText style={[styles.wordmark, styles.indent]}>Habit</AppText>
        </View>
        <AppText variant="heading" muted style={styles.tagline}>
          Small efforts.{'\n'}Meaningful progress.
        </AppText>
      </View>

      <View style={styles.mascot}>
        <View style={styles.glow} />
        <View style={{ zIndex: 1 }}>
          <SparkMascot size={230} />
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          style={({ pressed }) => [styles.primary, pressed && { opacity: 0.9 }]}
        >
          <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
            Get Started
          </AppText>
          <Ionicons name="arrow-forward" size={18} color={colors.onPrimary} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.signIn}>
          <AppText variant="bodyStrong">Sign In</AppText>
        </Pressable>
        <AppText variant="caption" muted style={styles.center}>
          Preview: Google sign-in arrives in Phase 2.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  wordmark: {
    fontFamily: 'Outfit_500Medium',
    fontSize: 58,
    lineHeight: 60,
    color: colors.primary,
    letterSpacing: -1,
  },
  indent: { marginLeft: 36 },
  tagline: { textAlign: 'center', fontFamily: 'Outfit_400Regular', fontSize: 20, lineHeight: 28 },
  mascot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.sparkTint,
    opacity: 0.7,
  },
  actions: { alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.md },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    minHeight: 56,
    alignSelf: 'stretch',
    marginHorizontal: spacing.xl,
  },
  signIn: { padding: spacing.md },
  center: { textAlign: 'center' },
});
