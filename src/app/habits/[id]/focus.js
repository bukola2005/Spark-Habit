import Ionicons from '@expo/vector-icons/Ionicons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import { sampleFocusSessions, sampleHabit } from '@/dev/sampleData';
import { useAuth } from '@/features/auth/AuthProvider';
import FocusRing from '@/features/focus/FocusRing';
import useFocusTimer from '@/features/focus/useFocusTimer';
import { dayKey } from '@/lib/dates';
import { formatDuration, sessionsToday } from '@/lib/focus';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

const PHASE_LABEL = { focus: 'Focus', break: 'Short break', longBreak: 'Long break' };

/**
 * Focus timer (Pomodoro) for one habit: focus for the habit's set time,
 * then a short break, with a long break after every 4th session.
 * Each finished session counts towards the habit's daily goal; reaching
 * the goal ticks the habit and drops its marble into the jar.
 *
 * The screen stays on while the timer runs.
 *
 * PREVIEW: sessions live on this screen only until Phase 3 saves them.
 * In preview, `?speed=60` makes a minute pass in a second, for demos.
 */
export default function FocusScreen() {
  const { id, speed } = useLocalSearchParams();
  const router = useRouter();
  const { preview } = useAuth();
  const { width, height } = useWindowDimensions();
  // The ring fits the window's width AND height, so a short screen doesn't squeeze things together.
  const ringSize = Math.round(Math.max(180, Math.min(width - spacing.lg * 4, 290, height * 0.42)));
  const habit = sampleHabit(id);
  const focus = habit.focus;
  const color = habitColors[habit.color];

  const [sessions, setSessions] = useState(sampleFocusSessions);
  const [message, setMessage] = useState(null);
  const today = sessionsToday(sessions, habit.id);
  const goalReached = focus ? today >= focus.goal : false;

  const timer = useFocusTimer({
    minutes: focus?.minutes ?? 25,
    breakMinutes: focus?.breakMinutes ?? 5,
    longBreakMinutes: focus?.longBreakMinutes ?? 15,
    speed: preview && Number(speed) > 0 ? Number(speed) : 1,
    onFocusEnd: ({ completed, focusedSeconds }) => {
      const before = sessionsToday(sessions, habit.id);
      setSessions((list) => [
        ...list,
        { id: `new-${Date.now()}`, habitId: habit.id, logDate: dayKey(new Date()), focusedSeconds, completed },
      ]);
      if (!completed) {
        setMessage({
          icon: 'time-outline',
          text: `Stopped early. ${formatDuration(focusedSeconds)} of focus still counts.`,
        });
      } else if (before + 1 === focus.goal) {
        setMessage({
          icon: 'checkmark-circle',
          strong: true,
          text: `Goal reached! ${habit.name} is done for today, and a marble dropped into your jar.`,
        });
      } else {
        setMessage({ icon: 'cafe-outline', text: 'Session done. Time for a break: stretch, sip some water.' });
      }
    },
  });

  // Keep the screen on while the timer runs, so the countdown stays visible.
  useEffect(() => {
    if (timer.status !== 'running') return undefined;
    activateKeepAwakeAsync('focus').catch(() => {});
    return () => {
      deactivateKeepAwake('focus').catch(() => {});
    };
  }, [timer.status]);

  function close() {
    const leave = () => (router.canGoBack() ? router.back() : router.replace(`/habits/${habit.id}`));
    const midFocus = timer.phase === 'focus' && timer.status !== 'idle';
    if (!midFocus) return leave();
    const stop = () => {
      timer.skip(); // saves the time so far (if at least a minute)
      leave();
    };
    if (Platform.OS === 'web') return stop();
    Alert.alert('Stop this session?', 'The time you have focused so far is still saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Stop', style: 'destructive', onPress: stop },
    ]);
    return undefined;
  }

  if (!focus) {
    return (
      <Screen>
        <TopBar onClose={close} habit={habit} color={color} />
        <AppText muted style={styles.center}>
          The focus timer is off for this habit. You can switch it on in the habit's settings.
        </AppText>
      </Screen>
    );
  }

  const onBreak = timer.phase !== 'focus';
  const ringColor = onBreak ? colors.primarySoft : color;
  const running = timer.status === 'running';
  const mainLabel = running ? 'Pause' : timer.status === 'paused' ? 'Resume' : onBreak ? 'Start break' : 'Start focus';
  const length =
    timer.phase === 'focus' ? focus.minutes : timer.phase === 'break' ? focus.breakMinutes : focus.longBreakMinutes;

  return (
    <Screen>
      <TopBar onClose={close} habit={habit} color={color} />

      <View style={styles.body}>
        <View style={[styles.phasePill, { backgroundColor: `${ringColor}26` }]}>
          <Ionicons name={onBreak ? 'cafe-outline' : 'hourglass-outline'} size={16} color={ringColor} />
          <AppText variant="bodyStrong" style={{ color: onBreak ? colors.text : color }}>
            {PHASE_LABEL[timer.phase]}
          </AppText>
        </View>

        <FocusRing
          left={timer.left}
          length={timer.length}
          color={ringColor}
          size={ringSize}
          label={`of ${length} min`}
        />

        {/* Today's goal: one dot per session */}
        <View
          style={styles.goal}
          accessible
          accessibilityLabel={`${Math.min(today, focus.goal)} of ${focus.goal} sessions today`}
        >
          <View style={styles.dots}>
            {Array.from({ length: focus.goal }, (_, i) => (
              <View key={i} style={[styles.dot, { borderColor: color }, i < today && { backgroundColor: color }]} />
            ))}
          </View>
          <AppText muted>
            {goalReached
              ? `Goal reached · ${today} ${today === 1 ? 'session' : 'sessions'} today`
              : `${today} of ${focus.goal} ${focus.goal === 1 ? 'session' : 'sessions'} today`}
          </AppText>
        </View>

        <View style={styles.controls}>
          <RoundButton
            icon="refresh"
            label="Start this timer again"
            onPress={timer.reset}
            disabled={timer.status === 'idle'}
          />
          <Pressable
            onPress={running ? timer.pause : timer.start}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.main,
              { backgroundColor: onBreak ? colors.primary : color },
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons name={running ? 'pause' : 'play'} size={22} color={colors.onPrimary} />
            <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
              {mainLabel}
            </AppText>
          </Pressable>
          <RoundButton
            icon="play-skip-forward"
            label={onBreak ? 'Skip the break' : 'End this session'}
            onPress={timer.skip}
          />
        </View>

        {message ? (
          <View
            style={[styles.message, message.strong && { backgroundColor: `${color}26` }]}
            accessibilityLiveRegion="polite"
          >
            <Ionicons name={message.icon} size={22} color={message.strong ? color : colors.textMuted} />
            <AppText style={{ flex: 1 }}>{message.text}</AppText>
          </View>
        ) : (
          <AppText variant="caption" muted style={styles.center}>
            {focus.minutes} min focus · {focus.breakMinutes} min break · long break after 4. The screen stays on while
            the timer runs.
          </AppText>
        )}
      </View>

      <AppText variant="caption" muted style={styles.center}>
        Preview: sessions aren't saved yet.
      </AppText>
    </Screen>
  );
}

function TopBar({ onClose, habit, color }) {
  return (
    <View style={styles.topBar}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close timer"
        style={styles.roundButton}
      >
        <Ionicons name="close" size={24} color={colors.text} />
      </Pressable>
      <View style={styles.title}>
        <Ionicons name={habit.icon} size={18} color={color} />
        <AppText variant="heading" numberOfLines={1}>
          {habit.name}
        </AppText>
      </View>
      <View style={{ width: 48 }} />
    </View>
  );
}

function RoundButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.roundButton, disabled && { opacity: 0.4 }, pressed && { opacity: 0.8 }]}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  roundButton: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  goal: { alignItems: 'center', gap: spacing.sm },
  dots: { flexDirection: 'row', gap: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minWidth: 170,
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    alignSelf: 'stretch',
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  center: { textAlign: 'center' },
});
