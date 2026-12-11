import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import CoveScene from '@/features/brand/CoveScene';
import CoveKeeper from '@/features/mascot/CoveKeeper';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Welcome: the first screen a new user sees. The name, the tagline, the
 * cove (a calm, safe little bay) with Kai the keeper, and one clear action.
 * "Continue with Google" signs you in (or creates your account the
 * first time). In preview mode (no Supabase yet) it just opens the app.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { preview, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const { width, height } = useWindowDimensions();
  const sceneWidth = Math.min(width, 720) - spacing.lg * 2;
  const sceneHeight = Math.min(sceneWidth * 0.95, height * 0.42);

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
    <Screen scroll={false}>
      <View style={styles.top}>
        <AppText style={styles.wordmark} accessibilityRole="header">
          Little Cove
        </AppText>
        <AppText variant="heading" muted style={styles.tagline}>
          Small efforts.{'\n'}Meaningful progress.
        </AppText>
      </View>

      <View style={styles.sceneWrap}>
        <CoveScene width={sceneWidth} height={sceneHeight}>
          <View style={styles.keeper}>
            <CoveKeeper size={Math.min(170, sceneHeight * 0.62)} mood="happy" />
          </View>
        </CoveScene>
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
  top: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  wordmark: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 48,
    lineHeight: 56,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    textAlign: 'center',
    fontFamily: 'Outfit_400Regular',
    fontSize: 20,
    lineHeight: 28,
  },
  sceneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  keeper: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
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
  error: { color: '#B23A24' }, // a darker coral, readable on sand
});
