import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import useSvgId from '@/lib/useSvgId';
import { brand } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';

/**
 * The cove: looking out of a warm sandstone cave onto a calm turquoise
 * bay, with the sun low over the water and light rays falling through.
 * Drawn in code (not a photo), so it's ours, sharp at any size, and the
 * water can gently shimmer. If "Reduce motion" is on, it stays still.
 *
 * Fills a rounded card `width` wide; `children` sit on top (the mascot).
 */
export default function CoveScene({ width = 320, height = 300, children }) {
  const uid = useSvgId();
  const shimmer = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(setStill).catch(() => {});
  }, []);

  useEffect(() => {
    if (still) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(shimmer, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [still, shimmer]);

  const drift = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] });
  const glow = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });

  return (
    <View
      style={{ width, height, borderRadius: 32, overflow: 'hidden' }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="A calm turquoise cove seen from inside a sunlit cave"
    >
      <Svg width={width} height={height} viewBox="0 0 320 300" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#7CC6EE" />
            <Stop offset="0.6" stopColor="#CFE9F6" />
            <Stop offset="1" stopColor={brand.sand} />
          </LinearGradient>
          <LinearGradient id={`${uid}sea`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#2FB8C8" />
            <Stop offset="0.5" stopColor={brand.lagoon} />
            <Stop offset="1" stopColor="#1B8FA8" />
          </LinearGradient>
          <LinearGradient id={`${uid}rock`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E9C79C" />
            <Stop offset="0.5" stopColor="#D8A877" />
            <Stop offset="1" stopColor="#B98157" />
          </LinearGradient>
          <RadialGradient id={`${uid}sun`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFF6DF" />
            <Stop offset="0.45" stopColor={brand.sun} />
            <Stop offset="1" stopColor={brand.sun} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={`${uid}ray`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </LinearGradient>
          <ClipPath id={`${uid}opening`}>
            <Path d="M58 300 L58 170 C58 92 104 40 162 40 C222 40 264 96 264 176 L264 300 Z" />
          </ClipPath>
        </Defs>

        {/* The view through the cave mouth */}
        <G clipPath={`url(#${uid}opening)`}>
          <Rect width="320" height="300" fill={`url(#${uid}sky)`} />
          <Ellipse cx="200" cy="150" rx="46" ry="46" fill={`url(#${uid}sun)`} />
          {/* Far headland with a few palms */}
          <Path d="M40 168 C80 150 120 158 150 164 L150 176 L40 176 Z" fill="#7FB59A" />
          <Path d="M70 156 L72 138 M72 138 C64 134 60 136 56 140 M72 138 C78 132 84 134 88 138 M72 138 C70 130 74 126 78 124" stroke="#4E8C6E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {/* The bay */}
          <Rect x="0" y="172" width="320" height="140" fill={`url(#${uid}sea)`} />
          {/* Sun path on the water */}
          <Ellipse cx="200" cy="186" rx="30" ry="4" fill="#FFF3D6" opacity="0.8" />
          <Ellipse cx="196" cy="198" rx="40" ry="3.5" fill="#FFF3D6" opacity="0.5" />
          <Ellipse cx="204" cy="212" rx="24" ry="3" fill="#FFF3D6" opacity="0.35" />
          {/* Beach in the foreground */}
          <Path d="M0 300 L0 250 C60 236 120 246 170 258 C220 270 270 262 320 250 L320 300 Z" fill={brand.sand} />
          <Path d="M0 252 C60 238 120 248 170 260 C220 272 270 264 320 252" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.8" />
        </G>

        {/* Cave walls framing the view */}
        <Path
          d="M0 0 L320 0 L320 300 L264 300 L264 176 C264 96 222 40 162 40 C104 40 58 92 58 170 L58 300 L0 300 Z"
          fill={`url(#${uid}rock)`}
        />
        {/* Rock texture: soft strata lines */}
        <G stroke="#B47C52" strokeWidth="2" fill="none" opacity="0.35" strokeLinecap="round">
          <Path d="M10 60 C30 52 44 58 60 50" />
          <Path d="M8 140 C20 132 34 138 46 128" />
          <Path d="M270 60 C286 52 300 60 314 52" />
          <Path d="M276 150 C290 142 300 150 314 140" />
          <Path d="M120 18 C150 10 190 12 220 20" />
        </G>
        {/* Warm light on the inner rim of the arch */}
        <Path d="M58 220 L58 170 C58 92 104 40 162 40 C222 40 264 96 264 176 L264 230" stroke="#FCE2B8" strokeWidth="5" fill="none" opacity="0.8" />
        {/* Hanging greenery at the top of the arch */}
        <G stroke="#6FA86A" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <Path d="M140 42 C142 60 138 74 141 90" />
          <Path d="M152 40 C150 54 154 62 151 72" />
          <Path d="M170 41 C172 58 168 70 171 82" />
        </G>
        <G fill="#8CC57A">
          <Ellipse cx="141" cy="62" rx="4" ry="2.4" />
          <Ellipse cx="139" cy="80" rx="4" ry="2.4" />
          <Ellipse cx="153" cy="58" rx="4" ry="2.4" />
          <Ellipse cx="169" cy="66" rx="4" ry="2.4" />
          <Ellipse cx="172" cy="80" rx="3.6" ry="2.2" />
        </G>
      </Svg>

      {/* Light rays falling through the cave, gently breathing */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: glow }]}>
        <Svg width={width} height={height} viewBox="0 0 320 300" preserveAspectRatio="xMidYMid slice">
          <Path d="M150 40 L176 40 L214 250 L150 250 Z" fill={`url(#${uid}ray)`} />
          <Path d="M184 44 L196 46 L248 230 L218 236 Z" fill={`url(#${uid}ray)`} opacity="0.7" />
        </Svg>
      </Animated.View>

      {/* Little glints drifting on the water */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift }] }]}>
        <Svg width={width} height={height} viewBox="0 0 320 300" preserveAspectRatio="xMidYMid slice">
          <G stroke="#E9FFFB" strokeWidth="2" strokeLinecap="round" opacity="0.85">
            <Path d="M96 206 L112 206" />
            <Path d="M128 222 L140 222" />
            <Path d="M232 214 L248 214" />
            <Path d="M100 234 L108 234" />
            <Path d="M236 232 L246 232" />
          </G>
        </Svg>
      </Animated.View>

      {children ? <View style={StyleSheet.absoluteFill}>{children}</View> : null}
    </View>
  );
}
