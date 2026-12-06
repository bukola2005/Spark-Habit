import { Link } from 'expo-router';

import AppText from '@/components/ui/AppText';
import EmptyState from '@/components/ui/EmptyState';
import Screen from '@/components/ui/Screen';

export default function NotFoundScreen() {
  return (
    <Screen>
      <EmptyState title="This page doesn't exist" message="Let's head back to today.">
        <Link href="/">
          <AppText variant="bodyStrong">Go to Today</AppText>
        </Link>
      </EmptyState>
    </Screen>
  );
}
