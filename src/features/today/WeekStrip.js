import { StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * This week, Monday to Sunday. Under each date a small round "pool"
 * fills with water by how many of that day's habits were done: empty,
 * part full, or brimming. Today is highlighted; future days are faint.
 *
 * `days`: [{ key, date, fraction (0–1), isToday, isFuture }]
 */
export default function WeekStrip({ days }) {
  return (
    <View style={styles.row} accessibilityRole="summary">
      {days.map((d) => {
        const label = d.date.toLocaleDateString('en-GB', { weekday: 'short' });
        const percent = Math.round(d.fraction * 100);
        return (
          <View
            key={d.key}
            style={[styles.day, d.isToday && styles.today]}
            accessible
            accessibilityLabel={`${d.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' })}${
              d.isToday ? ', today' : ''
            }: ${d.isFuture ? 'not yet' : `${percent}% of habits done`}`}
          >
            <AppText
              variant="caption"
              style={[styles.weekday, d.isToday && styles.onToday, d.isFuture && styles.faint]}
            >
              {label.slice(0, 3)}
            </AppText>
            <AppText style={[styles.date, d.isToday && styles.onToday, d.isFuture && styles.faint]}>
              {d.date.getDate()}
            </AppText>
            <View style={[styles.pool, d.isToday && styles.poolToday, d.isFuture && styles.poolFuture]}>
              {!d.isFuture ? <View style={[styles.water, { height: `${percent}%` }]} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  today: { backgroundColor: colors.primary, borderColor: colors.primary },
  weekday: { fontSize: 12, lineHeight: 16, color: colors.textMuted },
  date: { fontSize: 17, lineHeight: 22, fontFamily: 'Outfit_600SemiBold', color: colors.text },
  onToday: { color: colors.onPrimary },
  faint: { color: '#A7B4BD' },
  pool: {
    width: 18,
    height: 18,
    marginTop: 4,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    backgroundColor: colors.primaryTint,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  poolToday: { borderColor: colors.onPrimary, backgroundColor: 'rgba(255,255,255,0.25)' },
  poolFuture: { borderColor: '#D5DEE4', backgroundColor: 'transparent', borderStyle: 'dashed' },
  water: { width: '100%', backgroundColor: colors.lagoon },
});
