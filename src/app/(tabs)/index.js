import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Screen from '@/components/ui/Screen';
import { spacing } from '@/theme/tokens';

/** Today: the home screen. Phase 3 replaces the empty state with real habits. */
export default function TodayScreen() {
  const router = useRouter();
  const today = new Date();
  const weekday = today.toLocaleDateString(undefined, { weekday: 'long' });
  const date = today.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" muted>
          {weekday.toUpperCase()}
        </AppText>
        <AppText variant="display">{date}</AppText>
      </View>

      <EmptyState
        title="Your habits will live here"
        message="Start small. Most people find three habits a comfortable place to begin."
      >
        <Button title="Add a habit" onPress={() => router.push('/habits/new')} />
      </EmptyState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs },
});
