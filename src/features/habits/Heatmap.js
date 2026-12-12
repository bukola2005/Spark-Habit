import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dayKey, daysBefore, mondayIndex } from '@/lib/dates';

const CELL = 11;
const GAP = 3;

/**
 * A HabitKit-style grid: each column is a week (newest on the right),
 * each row a weekday (Monday at the top). Filled squares = done.
 *
 * The number of weeks adapts to the card's width: `onLayout` tells us
 * how wide the space is once the screen has been laid out.
 */
export default function Heatmap({ doneKeys, color }) {
  const [width, setWidth] = useState(0);
  const weeks = Math.max(1, Math.floor((width + GAP) / (CELL + GAP)));

  const today = new Date();
  const todayKey = dayKey(today);
  // The Monday that starts the left-most column.
  const firstMonday = daysBefore(today, mondayIndex(today) + (weeks - 1) * 7);

  const columns = [];
  for (let w = 0; w < weeks; w++) {
    const cells = [];
    for (let d = 0; d < 7; d++) {
      const day = daysBefore(firstMonday, -(w * 7 + d));
      const key = dayKey(day);
      const isFuture = day > today && key !== todayKey;
      const done = doneKeys.has(key);
      cells.push(
        <View
          key={d}
          style={[
            styles.cell,
            isFuture
              ? styles.future
              : { backgroundColor: color, opacity: done ? 1 : 0.16 },
            key === todayKey && styles.today,
          ]}
        />,
      );
    }
    columns.push(
      <View key={w} style={styles.column}>
        {cells}
      </View>,
    );
  }

  return (
    <View
      style={styles.grid}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {width > 0 ? columns : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: GAP, height: CELL * 7 + GAP * 6 },
  column: { gap: GAP },
  cell: { width: CELL, height: CELL, borderRadius: 3 },
  future: { backgroundColor: 'transparent' },
  today: { borderWidth: 1.5, borderColor: '#26301F' },
});
