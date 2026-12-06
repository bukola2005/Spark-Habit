import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import Screen from '@/components/ui/Screen';
import { spacing } from '@/theme/tokens';

/** Settings: account, reminders and data export arrive in later phases. */
export default function SettingsScreen() {
  return (
    <Screen>
      <AppText variant="title">Settings</AppText>
      <Card style={styles.card}>
        <AppText variant="heading">Account</AppText>
        <AppText muted>Sign-in with Google arrives in Phase 2.</AppText>
        <Link href="/welcome">
          <AppText variant="bodyStrong">Preview the welcome screen</AppText>
        </Link>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
