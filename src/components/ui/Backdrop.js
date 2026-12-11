import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import useSvgId from '@/lib/useSvgId';
import { colors } from '@/theme/tokens';

/**
 * The soft, glowing page background from the concept board:
 * bright white sand in the upper middle, fading to a warm beach at the edges.
 * Sits behind everything; touches pass straight through it.
 */
export default function Backdrop() {
  const uid = useSvgId();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`${uid}backdrop`} cx="50%" cy="30%" r="85%">
            <Stop offset="0" stopColor="#FFFCF6" />
            <Stop offset="0.6" stopColor={colors.background} />
            <Stop offset="1" stopColor={colors.backgroundDeep} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${uid}backdrop)`} />
      </Svg>
    </View>
  );
}
