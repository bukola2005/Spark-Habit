import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import Shell, { Pearl, PearlGradient, ShellGradients } from '@/features/pool/Shell';
import useSvgId from '@/lib/useSvgId';
import { colors } from '@/theme/tokens';

/**
 * The tide pool: a little rock pool in the cove where your progress
 * collects. Every completed habit-day drops one shell in that habit's
 * colour; every day you did all of your habits adds a pearl on the rim.
 *
 * Drawn on a 240 × 170 canvas (the viewBox) and scaled to `size` pixels
 * wide, so it stays sharp at any size.
 *
 * `shells`: habit colour names, oldest first. When there are more than
 * fit, the settled shells stay put and the last spot shows the newest,
 * so ticking a habit never reshuffles the pool.
 * `pearls`: how many pearls to show on the rim.
 * `animateDrops`: a new shell sinks in with a ripple.
 * `onShellPress(index)` / `selected`: make shells tappable.
 */

const VIEW_W = 240;
const VIEW_H = 170;
const CX = 120;
const CY = 82;
const SHELL_R = 7.5;

/** A tiny repeatable "random" number between 0 and 1. */
function noise(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A smooth closed outline through wobbly points around an ellipse. */
function blob(rx, ry, cy, seed, wobble, count = 14) {
  const pts = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const k = 1 + (noise(seed + i) - 0.5) * wobble;
    return [CX + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  // Catmull-Rom through the points, written as cubic Béziers.
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < count; i++) {
    const p0 = pts[(i - 1 + count) % count];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % count];
    const p3 = pts[(i + 2) % count];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

const RIM = blob(114, 76, 86, 3, 0.1);
const RIM_TOP = blob(108, 70, 82, 3, 0.1);
const WATER = blob(92, 54, CY, 9, 0.07);

/** Spots on the pool floor, in a scattered (but repeatable) order. */
const SLOTS = (() => {
  const slots = [];
  const stepX = SHELL_R * 2.2;
  const stepY = SHELL_R * 1.75;
  let row = 0;
  for (let y = CY - 40; y <= CY + 42; y += stepY, row++) {
    for (let x = CX - 84 + (row % 2 ? stepX / 2 : 0); x <= CX + 84; x += stepX) {
      const dx = (x - CX) / 78;
      const dy = (y - CY) / 44;
      if (dx * dx + dy * dy > 1) continue;
      const i = slots.length;
      slots.push({
        x: x + (noise(i * 3.1) - 0.5) * 4,
        y: y + (noise(i * 5.7) - 0.5) * 3,
        rotate: Math.round((noise(i * 7.3) - 0.5) * 70),
        order: noise(i * 11.9),
      });
    }
  }
  return slots.sort((a, b) => a.order - b.order);
})();

/** The most shells one pool can show. */
export const POOL_CAPACITY = SLOTS.length;

/**
 * Which shells (indexes into `shells`) the pool shows, spot by spot.
 * Up to capacity: all of them. Beyond: the first ones fill the pool and
 * the last spot holds the newest.
 */
export function visibleIndices(count) {
  if (count <= POOL_CAPACITY) return Array.from({ length: count }, (_, i) => i);
  return [...Array.from({ length: POOL_CAPACITY - 1 }, (_, i) => i), count - 1];
}

// Pearl spots along the front of the rim, middle first.
const PEARL_SPOTS = [90, 76, 104, 62, 118, 48, 132, 36, 144].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + Math.cos(a) * 101, y: 86 + Math.sin(a) * 64 };
});
export const PEARL_CAPACITY = PEARL_SPOTS.length;

export default function TidePool({
  shells = [],
  pearls = 0,
  size = 220,
  onShellPress,
  selected,
  animateDrops = false,
}) {
  const uid = useSvgId();
  const dropUid = useSvgId();
  const scale = size / VIEW_W;
  const height = size * (VIEW_H / VIEW_W);

  const placed = useMemo(
    () => visibleIndices(shells.length).map((index, slot) => ({ ...SLOTS[slot], tone: shells[index], index })),
    [shells],
  );

  // ---- The drop: the new shell sinks in and a ripple spreads -----------
  const previousCount = useRef(shells.length);
  const sink = useRef(new Animated.Value(1)).current;
  const [dropping, setDropping] = useState(null);

  useEffect(() => {
    const added = shells.length > previousCount.current;
    previousCount.current = shells.length;
    if (!animateDrops || !added) return;
    setDropping(shells.length - 1);
    sink.setValue(0);
    Animated.timing(sink, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic), // slows down as the water takes it
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => setDropping(null));
  }, [shells.length, animateDrops, sink]);

  const falling = dropping == null ? null : placed.find((s) => s.index === dropping);
  const chosen = placed.find((s) => s.index === selected);
  const shownPearls = PEARL_SPOTS.slice(0, Math.min(pearls, PEARL_CAPACITY));

  return (
    <View style={{ width: size, height }}>
      <Svg
        width={size}
        height={height}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        accessibilityRole="image"
        accessibilityLabel={`Tide pool holding ${shells.length} shells and ${pearls} pearls`}
      >
        <Defs>
          <ShellGradients uid={uid} />
          <PearlGradient uid={uid} />
          <LinearGradient id={`${uid}rock`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E4C8A0" />
            <Stop offset="1" stopColor="#B88A5C" />
          </LinearGradient>
          <LinearGradient id={`${uid}rockTop`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F2DDBD" />
            <Stop offset="1" stopColor="#D9B486" />
          </LinearGradient>
          <RadialGradient id={`${uid}water`} cx="50%" cy="45%" r="62%">
            <Stop offset="0" stopColor="#C6F3EA" />
            <Stop offset="0.55" stopColor="#62D2C2" />
            <Stop offset="1" stopColor="#2398B4" />
          </RadialGradient>
          <ClipPath id={`${uid}inside`}>
            <Path d={WATER} />
          </ClipPath>
        </Defs>

        {/* Shadow on the sand, then the rock rim */}
        <Ellipse cx={CX} cy="156" rx="104" ry="9" fill="#8A6A44" opacity="0.14" />
        <Path d={RIM} fill={`url(#${uid}rock)`} />
        <Path d={RIM_TOP} fill={`url(#${uid}rockTop)`} />
        <G stroke="#C9A174" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7">
          <Path d="M28 70 C34 66 40 66 44 68" />
          <Path d="M196 62 C202 60 208 62 212 66" />
          <Path d="M60 140 C66 143 74 143 80 141" />
          <Path d="M168 142 C174 140 182 140 188 136" />
        </G>

        {/* The water and everything on the pool floor */}
        <Path d={WATER} fill={`url(#${uid}water)`} />
        <G clipPath={`url(#${uid}inside)`}>
          {/* Sandy patches on the floor */}
          <Ellipse cx="92" cy="100" rx="34" ry="12" fill="#FFE3B3" opacity="0.35" />
          <Ellipse cx="150" cy="70" rx="26" ry="9" fill="#FFE3B3" opacity="0.28" />
          {/* Seaweed at the back */}
          <G stroke="#1B8F7E" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.6">
            <Path d="M58 64 C54 56 60 50 56 42" />
            <Path d="M64 66 C66 58 62 52 66 46" />
            <Path d="M178 58 C182 50 176 46 180 38" />
          </G>

          {placed
            .filter((s) => s.index !== dropping)
            .map((s) => (
              <Shell
                key={s.index}
                x={s.x}
                y={s.y}
                r={SHELL_R}
                tone={s.tone}
                rotate={s.rotate}
                uid={uid}
                shine={s.index % 9 === 4}
              />
            ))}

          {/* Light on the water: a tint, rippling caustics, the rim's shadow */}
          <Path d={WATER} fill="#3FC9B8" opacity="0.1" />
          <G stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.4">
            <Path d="M50 76 C60 72 68 80 78 76 C86 72 92 78 100 75" />
            <Path d="M128 96 C138 92 146 100 156 96 C164 92 170 98 178 95" />
            <Path d="M86 118 C94 115 100 121 108 118" />
            <Path d="M150 52 C158 49 164 55 172 52" />
          </G>
          <Path d={blob(92, 54, CY - 5, 9, 0.07)} fill="none" stroke="#0E2A3D" strokeWidth="9" opacity="0.1" />
        </G>
        <Path d={WATER} fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.6" />

        {/* A starfish and pebbles on the rim */}
        <Path
          d="M206 46 L209 53 L217 53 L211 58 L213 66 L206 61 L199 66 L201 58 L195 53 L203 53 Z"
          fill={colors.heart}
          stroke="#B44A36"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <Circle cx="206" cy="56" r="1.2" fill="#FFE3B3" />
        <Ellipse cx="30" cy="96" rx="6" ry="4" fill="#9FB3BF" />
        <Ellipse cx="38" cy="102" rx="4" ry="3" fill="#C2CFD6" />

        {/* Pearls: one per day you did everything */}
        {shownPearls.map((p, i) => (
          <Pearl key={i} x={p.x} y={p.y} r={5.2} uid={uid} />
        ))}

        {/* Tappable shells: a ring on the chosen one, and touch areas */}
        {chosen ? (
          <Circle cx={chosen.x} cy={chosen.y} r={SHELL_R + 3} fill="none" stroke={colors.primary} strokeWidth="2.5" />
        ) : null}
        {onShellPress
          ? placed.map((s) => (
              <Circle
                key={`hit-${s.index}`}
                cx={s.x}
                cy={s.y}
                r={SHELL_R + 1}
                fill="#000000"
                fillOpacity={0.001}
                onPress={() => onShellPress(s.index)}
              />
            ))
          : null}
      </Svg>

      {/* The ripple where the new shell lands */}
      {falling ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: (falling.x - 24) * scale,
            top: (falling.y - 9) * scale,
            width: 48 * scale,
            height: 18 * scale,
            opacity: sink.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.9, 0] }),
            transform: [{ scale: sink.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
          }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 48 18">
            <Ellipse cx="24" cy="9" rx="22" ry="7.5" fill="none" stroke="#FFFFFF" strokeWidth="2" />
            <Ellipse cx="24" cy="9" rx="13" ry="4.4" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.7" />
          </Svg>
        </Animated.View>
      ) : null}

      {/* The new shell, sinking from the surface to its spot */}
      {falling ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: (falling.x - 12) * scale,
            top: (falling.y - 12) * scale,
            width: 24 * scale,
            height: 24 * scale,
            opacity: sink.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }),
            transform: [
              { translateY: sink.interpolate({ inputRange: [0, 1], outputRange: [-46 * scale, 0] }) },
              { rotate: sink.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', `${falling.rotate}deg`] }) },
            ],
          }}
        >
          <Svg width="100%" height="100%" viewBox="-12 -12 24 24">
            <Defs>
              <ShellGradients uid={dropUid} />
            </Defs>
            <Shell r={SHELL_R} tone={falling.tone} uid={dropUid} shine />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
