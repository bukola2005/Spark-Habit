import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import Screen from '@/components/ui/Screen';
import CalendarIllustration from '@/features/habits/CalendarIllustration';
import { fonts } from '@/theme/fonts';
import { colors, habitColors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * New habit. Layout follows the "New habit" reference, with the concept
 * board's habit type, duration and 5-habit notice, in Spark Habit colours.
 *
 * PREVIEW: the form works on screen, but "Save Habit" doesn't store
 * anything until Phase 3.
 */

const ICONS = [
  'book-outline',
  'barbell-outline',
  'flower-outline',
  'water-outline',
  'create-outline',
  'walk-outline',
  'bed-outline',
  'musical-notes-outline',
  'leaf-outline',
  'cafe-outline',
];
const TYPES = [
  { id: 'app', label: 'App Link', icon: 'link-outline' },
  { id: 'physical', label: 'Physical', icon: 'barbell-outline' },
  { id: 'both', label: 'Both', icon: 'sparkles-outline' },
];
const DURATIONS = [
  { id: '7d', label: '7 days' },
  { id: '10d', label: '10 days' },
  { id: '1m', label: '1 month' },
  { id: '2m', label: '2 months' },
  { id: '3m', label: '3 months' },
];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function NewHabitScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(ICONS[0]);
  const [showIcons, setShowIcons] = useState(false);
  const [type, setType] = useState(null);
  const [appName, setAppName] = useState('');
  const [duration, setDuration] = useState('1m');
  const [showDurations, setShowDurations] = useState(false);
  const [days, setDays] = useState([true, true, true, true, true, true, true]);
  const [color, setColor] = useState('sage');
  const [reminder, setReminder] = useState(true);
  const [focusOn, setFocusOn] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [focusGoal, setFocusGoal] = useState(1);

  const everyDay = days.every(Boolean);
  const canSave = name.trim().length > 0 && days.some(Boolean);
  const accent = habitColors[color];

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function toggleDay(i) {
    setDays((d) => d.map((on, j) => (j === i ? !on : on)));
  }

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <AppText style={styles.title}>New habit</AppText>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.illustration}>
        <CalendarIllustration size={130} />
      </View>

      {/* Name */}
      <View style={styles.group}>
        <Label>Name your habit</Label>
        <View style={styles.field}>
          <Pressable
            onPress={() => setShowIcons((s) => !s)}
            accessibilityRole="button"
            accessibilityLabel="Choose an icon"
            style={[styles.iconButton, { backgroundColor: `${accent}26` }]}
          >
            <Ionicons name={icon} size={20} color={accent} />
          </Pressable>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Read a Book"
            placeholderTextColor="#A39C8D"
            maxLength={60}
            style={styles.input}
          />
        </View>
        {showIcons ? (
          <View style={styles.iconGrid}>
            {ICONS.map((i) => (
              <Pressable
                key={i}
                onPress={() => {
                  setIcon(i);
                  setShowIcons(false);
                }}
                accessibilityLabel={i.replace('-outline', '')}
                style={[styles.iconChoice, i === icon && { borderColor: accent, backgroundColor: `${accent}1F` }]}
              >
                <Ionicons name={i} size={20} color={i === icon ? accent : colors.textMuted} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {/* Habit type (optional) */}
      <View style={styles.group}>
        <Label>Habit type (optional)</Label>
        <View style={styles.chipRow}>
          {TYPES.map((t) => {
            const active = type === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setType(active ? null : t.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Ionicons name={t.icon} size={16} color={active ? colors.onPrimary : colors.text} />
                <AppText variant="caption" style={[styles.chipText, active && { color: colors.onPrimary }]}>
                  {t.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {type === 'app' || type === 'both' ? (
          <View style={styles.subField}>
            <View style={styles.field}>
              <Ionicons name="search" size={18} color={colors.textMuted} style={styles.leadIcon} />
              <TextInput
                value={appName}
                onChangeText={setAppName}
                placeholder="Which app? e.g. Medito"
                placeholderTextColor="#A39C8D"
                style={styles.input}
              />
            </View>
            <AppText variant="caption" muted>
              We'll look for it on your phone. If it isn't installed, you can get it from the Play Store.
            </AppText>
          </View>
        ) : null}
      </View>

      {/* Duration */}
      <View style={styles.group}>
        <Label>Duration</Label>
        <Pressable
          onPress={() => setShowDurations((s) => !s)}
          accessibilityRole="button"
          accessibilityLabel={`Duration: ${DURATIONS.find((d) => d.id === duration).label}`}
          style={styles.field}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.text} style={styles.leadIcon} />
          <AppText style={styles.selectText}>{DURATIONS.find((d) => d.id === duration).label}</AppText>
          <Ionicons
            name={showDurations ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.text}
            style={styles.trail}
          />
        </Pressable>
        {showDurations ? (
          <View style={styles.dropdown}>
            {DURATIONS.map((d) => (
              <Pressable
                key={d.id}
                onPress={() => {
                  setDuration(d.id);
                  setShowDurations(false);
                }}
                style={styles.option}
              >
                <AppText style={d.id === duration && { fontFamily: fonts.semibold }}>{d.label}</AppText>
                {d.id === duration ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {/* Repeat days */}
      <View style={styles.group}>
        <View style={styles.labelRow}>
          <Label>Repeat days</Label>
          <Pressable
            onPress={() => setDays(Array(7).fill(!everyDay))}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: everyDay }}
            style={styles.everyDay}
          >
            <AppText variant="caption" muted>
              Every day
            </AppText>
            <View style={[styles.checkbox, everyDay && styles.checkboxOn]}>
              {everyDay ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} /> : null}
            </View>
          </Pressable>
        </View>
        <View style={styles.days}>
          {DAYS.map((d, i) => (
            <Pressable
              key={i}
              onPress={() => toggleDay(i)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: days[i] }}
              accessibilityLabel={DAY_NAMES[i]}
              style={[styles.day, days[i] && styles.dayOn]}
            >
              <AppText variant="bodyStrong" style={days[i] ? { color: colors.onPrimary } : null}>
                {d}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Colour */}
      <View style={styles.group}>
        <Label>Colour</Label>
        <View style={styles.colors}>
          {Object.entries(habitColors).map(([id, hex]) => (
            <Pressable
              key={id}
              onPress={() => setColor(id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: color === id }}
              accessibilityLabel={id}
              style={[styles.colorRing, color === id && { borderColor: hex }]}
            >
              <View style={[styles.colorDot, { backgroundColor: hex }]} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Reminder */}
      <View style={styles.reminderCard}>
        <View style={styles.reminderRow}>
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          <AppText style={styles.flex}>Get reminders</AppText>
          <Switch
            value={reminder}
            onValueChange={setReminder}
            trackColor={{ false: '#D9D1C1', true: colors.primary }}
            thumbColor="#FFFFFF"
            activeThumbColor="#FFFFFF"
          />
        </View>
        {reminder ? (
          <View style={styles.reminderRow}>
            <AppText muted style={styles.flex}>
              Remind me at
            </AppText>
            <View style={styles.timePill}>
              <AppText variant="bodyStrong">07:00</AppText>
            </View>
          </View>
        ) : null}
      </View>

      {/* Focus timer (Pomodoro), optional */}
      <View style={styles.reminderCard}>
        <View style={styles.reminderRow}>
          <Ionicons name="hourglass-outline" size={20} color={colors.text} />
          <View style={styles.flex}>
            <AppText>Use a focus timer</AppText>
            <AppText variant="caption" muted>
              Time your sessions, Pomodoro style
            </AppText>
          </View>
          <Switch
            value={focusOn}
            onValueChange={setFocusOn}
            trackColor={{ false: '#D9D1C1', true: colors.primary }}
            thumbColor="#FFFFFF"
            activeThumbColor="#FFFFFF"
            accessibilityLabel="Use a focus timer"
          />
        </View>
        {focusOn ? (
          <>
            <Stepper
              label="Focus"
              unit="min"
              value={focusMinutes}
              onChange={setFocusMinutes}
              min={5}
              max={90}
              step={5}
            />
            <Stepper
              label="Break"
              unit="min"
              value={breakMinutes}
              onChange={setBreakMinutes}
              min={1}
              max={30}
              step={1}
            />
            <Stepper
              label="Daily goal"
              unit={focusGoal === 1 ? 'session' : 'sessions'}
              value={focusGoal}
              onChange={setFocusGoal}
              min={1}
              max={8}
              step={1}
            />
            <AppText variant="caption" muted>
              {focusGoal * focusMinutes} minutes of focus a day. Reaching it ticks the habit for you. A longer break
              comes after every 4 sessions.
            </AppText>
          </>
        ) : null}
      </View>

      {/* Habit limit, explained kindly */}
      <View style={styles.notice}>
        <Ionicons name="information-circle" size={22} color={colors.spark} />
        <AppText variant="caption" style={styles.flex}>
          You can focus on up to five habits at a time. Give your goals room to grow.
        </AppText>
      </View>

      <Pressable
        onPress={close}
        disabled={!canSave}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        style={({ pressed }) => [styles.save, !canSave && styles.saveDisabled, pressed && { opacity: 0.9 }]}
      >
        <AppText variant="bodyStrong" style={{ color: colors.onPrimary }}>
          Save Habit
        </AppText>
      </Pressable>
      <AppText variant="caption" muted style={styles.center}>
        Preview: saving arrives in Phase 3.
      </AppText>
    </Screen>
  );
}

/** A number with − and + buttons, e.g. "Focus  − 25 min +". */
function Stepper({ label, unit, value, onChange, min, max, step }) {
  const change = (by) => onChange(Math.min(max, Math.max(min, value + by)));
  return (
    <View style={styles.reminderRow}>
      <AppText muted style={styles.flex}>
        {label}
      </AppText>
      <Pressable
        onPress={() => change(-step)}
        disabled={value <= min}
        accessibilityRole="button"
        accessibilityLabel={`Less ${label.toLowerCase()}`}
        style={[styles.stepButton, value <= min && { opacity: 0.4 }]}
      >
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <AppText variant="bodyStrong" style={styles.stepValue} accessibilityLiveRegion="polite">
        {value} {unit}
      </AppText>
      <Pressable
        onPress={() => change(step)}
        disabled={value >= max}
        accessibilityRole="button"
        accessibilityLabel={`More ${label.toLowerCase()}`}
        style={[styles.stepButton, value >= max && { opacity: 0.4 }]}
      >
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

function Label({ children }) {
  return (
    <AppText muted style={styles.label}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.medium, fontSize: 30, lineHeight: 36 },
  close: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  illustration: { alignItems: 'center', marginVertical: -spacing.sm },
  group: { gap: spacing.sm },
  label: { fontSize: 15 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    minHeight: 54,
    paddingHorizontal: spacing.sm,
    ...shadow,
  },
  iconButton: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  leadIcon: { marginLeft: spacing.sm },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm,
    outlineStyle: 'none', // web preview only: hide the browser's focus box
  },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  iconChoice: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14 },
  subField: { gap: spacing.xs + 2 },
  selectText: { flex: 1, marginLeft: spacing.sm + 4 },
  trail: { marginRight: spacing.sm },
  dropdown: { backgroundColor: colors.surface, borderRadius: radius.md, paddingVertical: spacing.xs, ...shadow },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  everyDay: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: 4 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9C9483',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  dayOn: { backgroundColor: colors.primary },
  colors: { flexDirection: 'row', gap: spacing.sm },
  colorRing: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: { width: 30, height: 30, borderRadius: radius.pill },
  reminderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    ...shadow,
  },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { minWidth: 96, textAlign: 'center' },
  timePill: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  flex: { flex: 1 },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    backgroundColor: colors.sparkTint,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  save: {
    backgroundColor: colors.primary,
    minHeight: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDisabled: { opacity: 0.45 },
  center: { textAlign: 'center', marginTop: -spacing.sm },
});
