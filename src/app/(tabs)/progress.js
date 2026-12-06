import AppText from '@/components/ui/AppText';
import EmptyState from '@/components/ui/EmptyState';
import Screen from '@/components/ui/Screen';

/** Progress: the jar, calendar and streaks arrive in Phase 4. */
export default function ProgressScreen() {
  return (
    <Screen>
      <AppText variant="title">Your progress</AppText>
      <EmptyState
        title="Your jar is waiting"
        message="Every habit you complete adds a marble. Small efforts add up."
      />
    </Screen>
  );
}
