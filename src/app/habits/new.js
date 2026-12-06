import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import EmptyState from '@/components/ui/EmptyState';
import Screen from '@/components/ui/Screen';
import { colors, radius, spacing } from '@/theme/tokens';

/** Add habit: the real form (name, duration, weekdays, reminder) is Phase 3. */
export default function NewHabitScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">New habit</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={styles.close}
        >
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
      </View>
      <EmptyState
        title="Coming in Phase 3"
        message="You can focus on up to five habits at a time. Give your goals room to grow."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
