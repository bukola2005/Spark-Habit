import { StyleSheet, View } from 'react-native';

import AppText from './AppText';
import Card from './Card';
import { spacing } from '@/theme/tokens';

/** Friendly placeholder shown when a section has nothing in it yet. */
export default function EmptyState({ title, message, children }) {
  return (
    <Card style={styles.card}>
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      {message ? (
        <AppText muted style={styles.center}>
          {message}
        </AppText>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  center: { textAlign: 'center' },
  actions: { marginTop: spacing.md, alignSelf: 'stretch' },
});
