import { View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { colors, habitColors } from '@/theme/tokens';

/**
 * Friendly calendar drawing for the "New habit" screen: a sage calendar
 * with one day filled in (the first small step), plus a spark and a
 * little squiggle of energy.
 */
export default function CalendarIllustration({ size = 120 }) {
  const cells = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 45 + col * 19;
      const y = 72 + row * 22;
      const filled = row === 1 && col === 2;
      cells.push(
        <Rect
          key={`${row}-${col}`}
          x={x}
          y={y}
          width="14"
          height="17"
          rx="4"
          fill={filled ? habitColors.sage : '#FFFFFF'}
          stroke={colors.text}
          strokeWidth={filled ? 0 : 3}
        />,
      );
    }
  }

  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 160 160">
        {/* Calendar body */}
        <Rect x="30" y="38" width="100" height="92" rx="20" fill={habitColors.sage} />
        <Rect x="40" y="60" width="80" height="60" rx="10" fill="#FFFDF7" />
        <Path d="M40 62 L120 62" stroke={colors.text} strokeWidth="3" />
        {/* Rings */}
        <G fill={habitColors.sage} stroke={colors.text} strokeWidth="3">
          <Rect x="48" y="26" width="12" height="24" rx="6" />
          <Rect x="100" y="26" width="12" height="24" rx="6" />
        </G>
        {cells}
        {/* Energy squiggle (left) and spark (right) */}
        <Path
          d="M20 58 L28 50 L22 46 L30 38 L24 34 L32 26"
          stroke={habitColors.terracotta}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path d="M138 18 L141 28 L151 31 L141 34 L138 44 L135 34 L125 31 L135 28 Z" fill={colors.spark} />
        <Path d="M126 46 L132 40 M134 52 L142 50" stroke={habitColors.rose} strokeWidth="4" strokeLinecap="round" />
      </Svg>
    </View>
  );
}
