import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import PhotoTile from '@/features/memories/PhotoTile';
import { dayKey, mondayIndex } from '@/lib/dates';
import { colors, radius } from '@/theme/tokens';

const HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * A month where every day that has a memory shows its photo, like a
 * little photo diary. Tap a photo day to open that habit's timeline.
 *
 * `month`: any date in the month to show.
 * `days`: { [dayKey]: { habit, count } }, the first moment of each day.
 */
export default function PhotoCalendar({ month = new Date(), days = {} }) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(year, m, 1);
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const todayKey = dayKey(new Date());
  const today = new Date();

  const cells = Array(mondayIndex(first)).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, m, d));
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {HEADERS.map((h, i) => (
          <AppText key={i} variant="caption" muted style={styles.header}>
            {h}
          </AppText>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.row}>
          {week.map((date, i) => {
            if (!date) return <View key={i} style={styles.cell} />;
            const key = dayKey(date);
            const entry = days[key];
            const isToday = key === todayKey;
            const future = date > today && !isToday;
            const label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
            if (entry) {
              return (
                <Link key={key} href={`/memories/${entry.habit.id}`} asChild>
                  <Pressable
                    style={StyleSheet.flatten([styles.cell, isToday && styles.todayRing])}
                    accessibilityRole="link"
                    accessibilityLabel={`${label}: ${entry.count === 1 ? 'a moment' : `${entry.count} moments`} from ${
                      entry.habit.name
                    }`}
                  >
                    <PhotoTile
                      color={entry.habit.color}
                      icon={entry.habit.icon}
                      seed={date.getDate()}
                      style={styles.photo}
                    />
                    <View style={styles.datePill}>
                      <AppText style={styles.datePillText}>{date.getDate()}</AppText>
                    </View>
                    {entry.count > 1 ? <View style={styles.moreDot} /> : null}
                  </Pressable>
                </Link>
              );
            }
            return (
              <View
                key={key}
                style={[styles.cell, styles.plain, isToday && styles.todayRing]}
                accessibilityLabel={label}
              >
                <AppText style={[styles.dayText, future && styles.future, isToday && styles.todayText]}>
                  {date.getDate()}
                </AppText>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  row: { flexDirection: 'row', gap: 6 },
  header: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, aspectRatio: 0.8, borderRadius: radius.sm + 2, overflow: 'hidden' },
  plain: { backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  photo: { ...StyleSheet.absoluteFillObject, borderRadius: 0 },
  datePill: {
    position: 'absolute',
    top: 4,
    left: 4,
    minWidth: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
  },
  datePillText: { fontSize: 12, lineHeight: 18, fontFamily: 'Outfit_600SemiBold', color: colors.text },
  moreDot: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  dayText: { fontSize: 15, lineHeight: 20, fontFamily: 'Outfit_500Medium', color: colors.text },
  future: { color: '#A7B4BD' },
  todayRing: { borderWidth: 2, borderColor: colors.primary },
  todayText: { color: colors.primary, fontFamily: 'Outfit_600SemiBold' },
});
