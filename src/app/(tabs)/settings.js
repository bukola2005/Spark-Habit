import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Image, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Settings: account, what shows on Home, reminders, and your data.
 * The account card shows who is signed in (from Google). The switches
 * work on screen only for now; saving them comes in Phase 3.
 */
export default function SettingsScreen() {
  const { user, preview, signOut } = useAuth();
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || (preview ? 'Preview' : 'Your account');
  const email = user?.email;
  const avatar = user?.user_metadata?.avatar_url;

  function confirmSignOut() {
    const go = () => signOut().catch(() => {});
    if (Platform.OS === 'web') {
      go();
      return;
    }
    Alert.alert('Sign out?', 'Your habits stay safe in your account. Sign in again any time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: go },
    ]);
  }
  const [showPool, setShowPool] = useState(true);
  const [showGrids, setShowGrids] = useState(true);
  const [reminders, setReminders] = useState(true);

  return (
    <Screen>
      <AppText variant="title">Settings</AppText>

      <View style={styles.profile}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} accessibilityIgnoresInvertColors />
        ) : (
          <View style={styles.avatar}>
            <Ionicons name="person" size={26} color={colors.primary} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" muted numberOfLines={1}>
            {preview ? 'Preview mode · not signed in' : email ? `Google · ${email}` : 'Signed in with Google'}
          </AppText>
        </View>
      </View>

      <Section title="Home screen">
        <ToggleRow icon="water-outline" label="Tide pool on Home" value={showPool} onChange={setShowPool} />
        <ToggleRow icon="grid-outline" label="History grids on habit cards" value={showGrids} onChange={setShowGrids} />
      </Section>

      <Section title="Reminders">
        <ToggleRow icon="notifications-outline" label="Allow reminders" value={reminders} onChange={setReminders} />
        <LinkRow icon="time-outline" label="Reminder times" detail="Set per habit" />
      </Section>

      <Section title="Your data">
        <LinkRow icon="download-outline" label="Export my data" detail="Habits, history and photos" />
        <LinkRow icon="lock-closed-outline" label="Privacy" detail="Photos and notes are only yours" />
      </Section>

      <Section title="About">
        <LinkRow icon="help-circle-outline" label="Help and feedback" />
        <LinkRow icon="water-outline" label="About Little Cove" detail="Small efforts. Meaningful progress." />
      </Section>

      {preview ? null : (
        <Pressable accessibilityRole="button" style={styles.signOut} onPress={confirmSignOut}>
          <AppText variant="bodyStrong" style={{ color: colors.primary }}>
            Sign out
          </AppText>
        </Pressable>
      )}
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Little Cove 0.2{preview ? ' · Preview' : ''}
      </AppText>
    </Screen>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" muted style={styles.sectionTitle}>
        {title.toUpperCase()}
      </AppText>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ToggleRow({ icon, label, value, onChange }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.text} />
      <AppText style={{ flex: 1 }}>{label}</AppText>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#C9D6DE', true: colors.primary }}
        thumbColor="#FFFFFF"
        activeThumbColor="#FFFFFF"
        accessibilityLabel={label}
      />
    </View>
  );
}

function LinkRow({ icon, label, detail, ...props }) {
  return (
    <Pressable style={styles.row} accessibilityRole="button" {...props}>
      <Ionicons name={icon} size={20} color={colors.text} />
      <View style={{ flex: 1 }}>
        <AppText>{label}</AppText>
        {detail ? (
          <AppText variant="caption" muted>
            {detail}
          </AppText>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: spacing.sm },
  sectionTitle: { marginLeft: spacing.xs },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
  },
  signOut: { alignItems: 'center', padding: spacing.md },
});
