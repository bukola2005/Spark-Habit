import { StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import { dayKey, mondayIndex } from '@/lib/dates';
import { colors } from '@/theme/tokens';

const HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * A month of round day cells (Monday first), as on the concept board.
 * The caller decides each day's colours through `dayStyle(key, date)`,
 * which returns { background, text }, so the same calendar serves the
 * Progress screen (all habits) and a habit's own page (one habit).
 */
export default function MonthCalendar({ month = new Date(), dayStyle, size = 38 }) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(year, m, 1);
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const todayKey = dayKey(new Date());

  // Leading blanks so the 1st lands under the right weekday.
  const cells = Array(mondayIndex(first)).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, m, d));
  while (cells.length % 7) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {HEADERS.map((h) => (
          <AppText key={h} variant="caption" muted style={[styles.header, { width: size }]}>
            {h}
          </AppText>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.row}>
          {week.map((date, i) => {
            if (!date) return <View key={i} style={{ width: size, height: size }} />;
            const key = dayKey(date);
            const look = dayStyle(key, date);
            const isToday = key === todayKey;
            return (
              <View
                key={i}
                accessibilityLabel={`${date.getDate()}${look.label ? `: ${look.label}` : ''}`}
                style={[
                  styles.day,
                  { width: size, height: size, backgroundColor: look.background },
                  isToday && styles.today,
                ]}
              >
                <AppText variant="caption" style={{ color: look.text, fontSize: 13 }}>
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
  wrap: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  header: { textAlign: 'center' },
  day: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: colors.primary },
});
