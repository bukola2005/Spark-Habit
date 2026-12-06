import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { brand } from '@/theme/tokens';

const LEAF = 'M4 40 C10 18 30 6 56 4 C50 26 32 40 4 40 Z M4 40 L40 14';

/** One soft sage leaf with a vein. */
function Leaf({ style, size = 64, flip }) {
  return (
    <Svg width={size} height={size * 0.75} viewBox="0 0 60 45" style={[style, flip && { transform: [{ scaleX: -1 }] }]}>
      <Path d={LEAF} fill={brand.sage} stroke={brand.cream} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

/** Decorative leaves in the corners of the Welcome screen. */
export default function Leaves() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Leaf size={84} style={[styles.abs, { top: 40, left: -18, opacity: 0.5, transform: [{ rotate: '20deg' }] }]} />
      <Leaf size={54} style={[styles.abs, { top: 112, left: 6, opacity: 0.35, transform: [{ rotate: '-30deg' }] }]} />
      <Leaf size={72} flip style={[styles.abs, { top: 300, right: -14, opacity: 0.4 }]} />
      <Leaf size={60} style={[styles.abs, { bottom: 170, left: -10, opacity: 0.3, transform: [{ rotate: '60deg' }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({ abs: { position: 'absolute' } });
