import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { shade } from '@/features/progress/Marble';
import useSvgId from '@/lib/useSvgId';
import { habitColors, radius } from '@/theme/tokens';

/**
 * PREVIEW STAND-IN FOR A PHOTO.
 * Real memories show the user's own picture (Phase 8). Until then this
 * draws a soft gradient in the habit's colour with the habit's icon,
 * so layouts can be judged without using anyone's real photos.
 */
export default function PhotoTile({ color = 'sage', icon = 'image-outline', seed = 0, style }) {
  const hex = habitColors[color];
  const id = `${useSvgId()}photo`;
  const angle = seed % 2;
  return (
    <View style={[styles.tile, style]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1={angle} y1="0" x2={1 - angle} y2="1">
            <Stop offset="0" stopColor={shade(hex, 0.75 - (seed % 3) * 0.08)} />
            <Stop offset="1" stopColor={shade(hex, 0.25)} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      <Ionicons name={icon} size={28} color={shade(hex, -0.2)} style={{ opacity: 0.55 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
