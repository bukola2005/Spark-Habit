import AppText from '@/components/ui/AppText';
import EmptyState from '@/components/ui/EmptyState';
import Screen from '@/components/ui/Screen';

/** Memories: one sideways-scrolling row per habit, arriving in Phase 8. */
export default function MemoriesScreen() {
  return (
    <Screen>
      <AppText variant="title">Memories</AppText>
      <EmptyState
        title="No memories yet"
        message="Photos you add to a habit will gather here, grouped by habit."
      />
    </Screen>
  );
}
