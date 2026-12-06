import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import Screen from '@/components/ui/Screen';
import { colors, spacing } from '@/theme/tokens';

/**
 * Welcome / sign-in. The logo is the name in text for now (logo undecided).
 * Google sign-in is wired up in Phase 2; the button just previews the layout.
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen scroll={false}>
      <View style={styles.hero}>
        <AppText variant="display" style={styles.wordmark}>
          Spark Habit
        </AppText>
        <AppText variant="heading" muted style={styles.center}>
          Small efforts.{'\n'}Meaningful progress.
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button title="Continue with Google" disabled />
        <AppText variant="caption" muted style={styles.center}>
          Sign-in arrives in Phase 2.
        </AppText>
        <Button title="Back to the app" variant="secondary" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  wordmark: { fontSize: 44, lineHeight: 52, color: colors.primary, textAlign: 'center' },
  center: { textAlign: 'center' },
  actions: { gap: spacing.md, paddingBottom: spacing.lg },
});
