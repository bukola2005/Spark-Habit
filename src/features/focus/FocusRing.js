import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import AppText from '@/components/ui/AppText';
import { formatClock } from '@/lib/focus';
import { colors } from '@/theme/tokens';

/**
 * The countdown: a ring that empties as the time runs down, with the
 * time left in the middle (e.g. "24:59") and a small label under it.
 */
export default function FocusRing({ left, length, color = colors.primary, label, size = 260 }) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const share = length ? Math.max(0, Math.min(1, left / length)) : 0;
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${formatClock(left)} left`}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={`${color}26`} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference * share} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <AppText style={{ fontSize: size * 0.22, lineHeight: size * 0.27, fontFamily: 'Outfit_500Medium' }}>
        {formatClock(left)}
      </AppText>
      {label ? <AppText muted>{label}</AppText> : null}
    </View>
  );
}
