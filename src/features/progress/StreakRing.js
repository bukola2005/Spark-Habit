import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import AppText from '@/components/ui/AppText';
import { colors } from '@/theme/tokens';

/**
 * A ring that fills as a value grows, with the number in the middle.
 * Used for "18 days" on a habit's page; the ring shows how far through
 * the current cycle the habit is.
 */
export default function StreakRing({ value, unit = 'Days', progress = 0, size = 150, color = colors.primary }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.primaryTint} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference * clamped} ${circumference}`}
          // Start the ring at 12 o'clock instead of 3 o'clock.
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <AppText style={{ fontSize: 44, lineHeight: 50, fontFamily: 'Fraunces_600SemiBold' }}>{value}</AppText>
      <AppText muted>{unit}</AppText>
    </View>
  );
}
