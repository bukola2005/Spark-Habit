import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import Screen from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';

/**
 * Google sends people back here after they sign in
 * (sparkhabit://auth/callback?code=…). Usually the sign-in button has
 * already finished the job; this screen covers the cases where Android
 * opens the app from the link instead.
 */
export default function AuthCallback() {
  const { code, error_description: googleError } = useLocalSearchParams();
  const { session } = useAuth();
  const [problem, setProblem] = useState(googleError ? String(googleError) : null);

  useEffect(() => {
    if (session) {
      router.replace('/');
      return;
    }
    // The browser preview finishes sign-in by itself (detectSessionInUrl).
    if (!code || !supabase || Platform.OS === 'web' || problem) return;
    supabase.auth.exchangeCodeForSession(String(code)).then(({ error }) => {
      if (error) setProblem('That sign-in link has expired. Please try again.');
    });
  }, [session, code, problem]);

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        {problem ? (
          <>
            <AppText variant="heading" style={styles.text}>
              We couldn’t sign you in
            </AppText>
            <AppText muted style={styles.text}>
              {problem}
            </AppText>
            <Button title="Back to start" onPress={() => router.replace('/welcome')} />
          </>
        ) : (
          <>
            <ActivityIndicator color={colors.primary} />
            <AppText muted>Signing you in…</AppText>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  text: { textAlign: 'center' },
});
