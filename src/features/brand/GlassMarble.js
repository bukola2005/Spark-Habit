import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import useSvgId from '@/lib/useSvgId';

const NATIVE = Platform.OS !== 'web';

/**
 * The hero glass marble for the Welcome screen, after the reference photo:
 * clear glass, a green cat's-eye ribbon with a yellow-green lobe, a hint of
 * teal, a bright glint, and green light spilling onto the floor.
 *
 * It is three stacked drawings:
 *   1. glass + floor shadow (still)
 *   2. the cat's-eye ribbon (turns as if the marble spins on the spot)
 *   3. reflections and glint (still, so the light stays in one place)
 * The whole marble also floats up and down a little.
 * If the phone's "Reduce motion" setting is on, it stays still.
 */
export default function GlassMarble({ size = 220 }) {
  const uid = useSvgId();
  const spin = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(setReduceMotion).catch(() => {});
  }, []);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: NATIVE }),
    );
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(float, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    spinLoop.start();
    floatLoop.start();
    return () => {
      spinLoop.stop();
      floatLoop.stop();
    };
  }, [reduceMotion, spin, float]);

  // cos-like curve: 1 → 0 (edge-on) → -1 (turned round) → 0 → 1
  const frontFace = spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.02, -1, 0.02, 1] });
  const backFace = spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [-1, 0.02, 1, 0.02, -1] });
  const lift = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const shadowScale = float.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] });

  const ball = size * 0.82; // the marble's diameter inside the drawing area
  const layer = { position: 'absolute', left: (size - ball) / 2, top: 0, width: ball, height: ball };

  return (
    <View
      style={{ width: size, height: size * 1.05 }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="A green glass marble"
    >
      {/* Floor: soft shadow and green light passing through the glass */}
      <Animated.View
        style={{ position: 'absolute', left: 0, top: ball * 0.86, width: size, height: size * 0.22, transform: [{ scaleX: shadowScale }] }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 200 44">
          <Defs>
            <RadialGradient id={`${uid}shadow`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#2C3214" stopOpacity="0.32" />
              <Stop offset="1" stopColor="#2C3214" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id={`${uid}caustic`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#B7D86A" stopOpacity="0.55" />
              <Stop offset="1" stopColor="#B7D86A" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="104" cy="20" rx="78" ry="12" fill={`url(#${uid}shadow)`} />
          <Ellipse cx="62" cy="24" rx="44" ry="10" fill={`url(#${uid}caustic)`} />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: size, height: ball, transform: [{ translateY: lift }] }}>
        {/* 1. The glass */}
        <View style={layer}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id={`${uid}glass`} cx="45%" cy="40%" r="62%">
                <Stop offset="0" stopColor="#E4EADA" stopOpacity="0.95" />
                <Stop offset="0.7" stopColor="#A9BAA6" stopOpacity="0.92" />
                <Stop offset="1" stopColor="#5F7466" stopOpacity="0.95" />
              </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="49" fill={`url(#${uid}glass)`} />
          </Svg>
        </View>

        {/* 2. The cat's-eye ribbon. The marble spins on the spot: the ribbon
               turns edge-on and back (front and back faces move opposite
               ways), which reads as a real 3D spin. */}
        <Animated.View style={[layer, { opacity: 0.45, transform: [{ scaleX: backFace }] }]}>
          <Ribbon uid={`${uid}b`} back />
        </Animated.View>
        <Animated.View style={[layer, { transform: [{ scaleX: frontFace }] }]}>
          <Ribbon uid={`${uid}f`} />
        </Animated.View>

        {/* 3. Reflections and glint, still */}
        <View style={layer}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="48.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.5" />
            <Circle cx="50" cy="50" r="49" fill="none" stroke="#3F5246" strokeOpacity="0.35" strokeWidth="1" />
            <Path d="M14 40 C16 24 28 12 44 8" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="4" strokeLinecap="round" fill="none" />
            <Ellipse cx="30" cy="22" rx="6" ry="3" fill="#FFFFFF" opacity="0.7" transform="rotate(-35 30 22)" />
            <Path d="M86 62 C84 74 76 84 66 90" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            {/* The little star glint from the photo */}
            <Path d="M78 46 L79.6 51.4 L85 53 L79.6 54.6 L78 60 L76.4 54.6 L71 53 L76.4 51.4 Z" fill="#FFFFFF" />
            <Circle cx="78" cy="53" r="2.2" fill="#FFFDE8" />
          </Svg>
        </View>
      </Animated.View>
    </View>
  );
}

/** The twisted glass vane inside the marble: deep green above, lime below. */
function Ribbon({ uid, back = false }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <ClipPath id={`${uid}clip`}>
          <Circle cx="50" cy="50" r="46" />
        </ClipPath>
        <RadialGradient id={`${uid}teal`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#2FB3D6" stopOpacity="0.8" />
          <Stop offset="1" stopColor="#2FB3D6" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`${uid}vane`} x1="0.3" y1="0" x2="0.6" y2="1">
          <Stop offset="0" stopColor="#1F7A34" />
          <Stop offset="0.45" stopColor="#3FB548" />
          <Stop offset="0.75" stopColor="#9BD34A" />
          <Stop offset="1" stopColor="#E2F07A" />
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#${uid}clip)`}>
        {back ? (
          <Path d="M60 4 C24 4 8 30 26 50 C38 64 20 82 32 97 C48 100 66 92 60 80 C55 68 72 58 72 44 C72 28 54 18 60 4 Z" fill="#4E8F4A" />
        ) : (
          <>
            {/* The vane: an S that sweeps right, then back to the middle */}
            <Path
              d="M40 4 C76 4 94 30 74 50 C62 64 80 82 68 97 C52 100 34 92 40 80 C45 68 28 58 28 44 C28 28 46 18 40 4 Z"
              fill={`url(#${uid}vane)`}
            />
            {/* Its shaded fold, for depth */}
            <Path d="M28 44 C28 28 46 18 40 4 C52 14 52 30 46 44 C41 55 46 66 48 78 C38 68 28 58 28 44 Z" fill="#165E28" opacity="0.5" />
            {/* Teal light caught low in the glass */}
            <Ellipse cx="30" cy="72" rx="12" ry="9" fill={`url(#${uid}teal)`} />
          </>
        )}
      </G>
    </Svg>
  );
}
