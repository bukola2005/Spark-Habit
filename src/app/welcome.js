import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Leaves from '@/components/ui/Leaves';
import Screen from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import GlassMarble from '@/features/brand/GlassMarble';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Welcome: the first screen a new user sees. Follows the concept board:
 * the name (our logo for now), the tagline, a spinning glass marble
 * (the heart of the app) and one clear action.
 * "Continue with Google" signs you in (or creates your account the
 * first time). In preview mode (no Supabase yet) it just opens the app.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { preview, signInWithGoogle } = useAuth();
  // Smaller marble on short screens (or a short laptop window) so nothing overlaps.
  const { height } = useWindowDimensions();
  const marbleSize = Math.round(Math.max(130, Math.min(230, height * 0.3)));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  async function start() {
    if (preview) {
      router.replace('/');
      return;
    }
    setProblem(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      // Once signed in, the app moves to Home by itself (see _layout.js).
    } catch (error) {
      setProblem(
        error.message?.includes('network')
          ? 'No connection. Check your internet and try again.'
          : 'Sign-in didn’t work. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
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
        <GlassMarble size={marbleSize} />
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy }}
          disabled={busy}
          onPress={start}
          style={({ pressed }) => [styles.primary, (pressed || busy) && { opacity: 0.9 }]}
        >
          {busy ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <>
              <Ionicons name="logo-google" size={18} color={colors.onPrimary} />
              <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
                Continue with Google
              </AppText>
            </>
          )}
        </Pressable>
        {problem ? (
          <AppText variant="caption" style={[styles.center, styles.error]} accessibilityLiveRegion="polite">
            {problem}
          </AppText>
        ) : null}
        <AppText variant="caption" muted style={styles.center}>
          {preview
            ? 'Preview mode: opens the app with sample habits.'
            : 'New here? This creates your account. Your habits stay private to you.'}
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
  tagline: {
    textAlign: 'center',
    fontFamily: 'Outfit_400Regular',
    fontSize: 20,
    lineHeight: 28,
  },
  mascot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  center: { textAlign: 'center' },
  error: { color: '#A63D28' }, // a darker coral, readable on cream
});
