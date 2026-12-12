import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/ui/AppText';
import { colors, radius } from '@/theme/tokens';

/**
 * "Marbles per week": one bar per week, newest on the right.
 * One series, so one colour; this week is drawn in Deep Olive to stand out.
 * Tap a bar to read its exact number (there's no hover on a phone).
 */
export default function WeeklyBars({ weeks, height = 120 }) {
  const [selected, setSelected] = useState(weeks.length - 1);
  const max = Math.max(1, ...weeks.map((w) => w.value));
  const current = weeks[selected];

  return (
    <View style={styles.wrap}>
      <AppText variant="caption" muted accessibilityLiveRegion="polite">
        {current.label}:{' '}
        <AppText variant="caption" style={{ color: colors.text, fontFamily: 'Outfit_600SemiBold' }}>
          {current.value} marbles
        </AppText>
      </AppText>
      <View style={[styles.bars, { height }]}>
        {weeks.map((w, i) => {
          const isLast = i === weeks.length - 1;
          return (
            <Pressable
              key={w.label}
              onPress={() => setSelected(i)}
              accessibilityRole="button"
              accessibilityLabel={`${w.label}: ${w.value} marbles`}
              // The touch area is the whole column, bigger than the bar itself.
              style={styles.column}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max(4, (w.value / max) * height),
                    backgroundColor: isLast ? colors.primary : colors.primarySoft,
                    opacity: selected === i || isLast ? 1 : 0.75,
                  },
                  selected === i && styles.barSelected,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.axis} />
      <View style={styles.axisLabels}>
        <AppText variant="caption" muted>
          {weeks[0].short}
        </AppText>
        <AppText variant="caption" muted>
          This week
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { borderTopLeftRadius: radius.sm - 6, borderTopRightRadius: radius.sm - 6 },
  barSelected: { borderWidth: 2, borderColor: colors.text },
  axis: { height: 1, backgroundColor: colors.border, marginTop: -8 },
  axisLabels: { flexDirection: 'row', justifyContent: 'space-between' },
});
