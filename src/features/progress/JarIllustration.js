import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

import Marble, { MarbleGradients } from '@/features/progress/Marble';
import useSvgId from '@/lib/useSvgId';
import { colors } from '@/theme/tokens';

/**
 * The Progress Jar: an open glass mason jar (no lid), after the
 * hand-drawn reference, so marbles can drop in from above.
 *
 * Everything is drawn on a 200 × 250 "canvas" (the viewBox) and scaled
 * to `size` pixels wide, so it stays sharp at any size.
 *
 * `marbles`: habit colour names, oldest first. When there are more than
 * fit, the settled marbles stay put and the top spot always shows the
 * newest one, so ticking a habit never reshuffles the whole jar.
 * `animateDrops`: when a marble is added, it falls in through the opening.
 * `onMarblePress(index)` / `selected`: make marbles tappable (jar screen).
 */

const VIEW_W = 200;
const VIEW_H = 250;
const R = 12.5; // marble radius in canvas units
const TOP = 30; // where the jar's opening sits

// Glass body: wide mouth, short neck, gentle shoulders, straight sides.
const BODY =
  'M46 36 L46 48 C46 58 30 58 30 72 L30 224 C30 238 40 244 54 244 L146 244 ' +
  'C160 244 170 238 170 224 L170 72 C170 58 154 58 154 48 L154 36 Z';

/** Every marble position the jar can hold, bottom row first. */
function marbleSlots() {
  const slots = [];
  const rowStep = R * 1.74; // hexagonal packing: rows overlap a little
  for (let row = 0; ; row++) {
    const y = 242 - R - row * rowStep;
    if (y < 84) break; // stay below the shoulders
    const offset = row % 2 ? R : 0;
    for (let x = 32 + R + offset; x <= 168 - R; x += R * 2) {
      const wobble = Math.sin(row * 7.3 + x * 0.91) * 1.6; // looks hand-placed
      slots.push({ x: x + wobble, y: y + wobble * 0.6 });
    }
  }
  return slots;
}

const SLOTS = marbleSlots();

/** The most marbles one jar can show. */
export const JAR_CAPACITY = SLOTS.length;

/**
 * Which marbles (indexes into `marbles`) the jar shows, slot by slot.
 * Up to capacity: all of them. Beyond: the first ones fill the jar and
 * the top slot holds the newest.
 */
export function visibleIndices(count) {
  if (count <= JAR_CAPACITY) return Array.from({ length: count }, (_, i) => i);
  return [...Array.from({ length: JAR_CAPACITY - 1 }, (_, i) => i), count - 1];
}

export default function JarIllustration({ marbles = [], size = 180, onMarblePress, selected, animateDrops = false }) {
  const uid = useSvgId();
  const dropUid = useSvgId();
  const scale = size / VIEW_W;

  const placed = useMemo(
    () => visibleIndices(marbles.length).map((index, slot) => ({ ...SLOTS[slot], tone: marbles[index], index })),
    [marbles],
  );

  // ---- The drop animation -------------------------------------------
  const previousCount = useRef(marbles.length);
  const fall = useRef(new Animated.Value(1)).current;
  const [dropping, setDropping] = useState(null); // index of the falling marble

  useEffect(() => {
    const added = marbles.length > previousCount.current;
    previousCount.current = marbles.length;
    if (!animateDrops || !added) return;
    setDropping(marbles.length - 1);
    fall.setValue(0);
    Animated.timing(fall, {
      toValue: 1,
      duration: 750,
      easing: Easing.bounce, // lands with a little bounce, like a real marble
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => setDropping(null));
  }, [marbles.length, animateDrops, fall]);

  const falling = dropping == null ? null : placed.find((m) => m.index === dropping);
  const chosen = placed.find((m) => m.index === selected);

  return (
    <View style={{ width: size, height: size * (VIEW_H / VIEW_W) }}>
      <Svg
        width={size}
        height={(size * VIEW_H) / VIEW_W}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        accessibilityRole="image"
        accessibilityLabel={`Progress jar holding ${marbles.length} marbles`}
      >
        <Defs>
          <MarbleGradients uid={uid} />
          <LinearGradient id={`${uid}glass`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#E3EAD2" stopOpacity="0.75" />
            <Stop offset="0.5" stopColor="#F7F8EE" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#DCE4C8" stopOpacity="0.7" />
          </LinearGradient>
          <ClipPath id={`${uid}inside`}>
            <Path d={BODY} />
          </ClipPath>
        </Defs>

        {/* Soft shadow on the table */}
        <Ellipse cx="100" cy="246" rx="80" ry="5" fill="#5B4A2C" opacity="0.12" />

        {/* Back of the glass and the far edge of the opening */}
        <Path d={BODY} fill={`url(#${uid}glass)`} />
        <Path
          d={`M42 ${TOP} C42 ${TOP - 9} 158 ${TOP - 9} 158 ${TOP}`}
          fill="none"
          stroke="#A9B795"
          strokeWidth="3"
          opacity="0.8"
        />

        {/* Marbles, clipped so none poke outside the glass */}
        <G clipPath={`url(#${uid}inside)`}>
          {placed
            .filter((m) => m.index !== dropping)
            .map((m) => (
              <Marble
                key={m.index}
                x={m.x}
                y={m.y}
                r={R}
                tone={m.tone}
                rotate={(m.index * 137) % 360}
                sparkle={m.index % 7 === 3}
                uid={uid}
              />
            ))}
        </G>

        {/* Front glass: outline, measuring lines, reflections */}
        <Path d={BODY} fill="none" stroke="#A9B795" strokeWidth="2.5" strokeLinejoin="round" />
        {[110, 140, 170, 200].map((y) => (
          <Path
            key={y}
            d={`M36 ${y} L${y % 60 === 20 ? 62 : 54} ${y}`}
            stroke="#A9B795"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
        ))}
        <Path
          d="M42 92 C40 130 40 190 44 222"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.5"
          fill="none"
        />
        <Path
          d="M158 96 C160 130 160 180 157 206"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.4"
          fill="none"
        />
        {/* Neck threads */}
        <Path d="M46 42 C80 46 120 46 154 42" stroke="#A9B795" strokeWidth="1.6" fill="none" opacity="0.7" />
        <Path d="M46 48 C80 52 120 52 154 48" stroke="#A9B795" strokeWidth="1.6" fill="none" opacity="0.5" />
        {/* The rim: the near edge of the open mouth */}
        <Path
          d={`M40 ${TOP} C40 ${TOP + 10} 160 ${TOP + 10} 160 ${TOP}`}
          fill="none"
          stroke="#A9B795"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Path
          d={`M48 ${TOP + 2} C70 ${TOP + 7} 96 ${TOP + 8} 118 ${TOP + 7}`}
          stroke="#FFFFFF"
          strokeWidth="1.6"
          opacity="0.7"
          fill="none"
        />

        {/* Sparkles above the jar, like in the drawing */}
        <Path d="M22 8 L25 17 L34 20 L25 23 L22 32 L19 23 L10 20 L19 17 Z" fill={colors.spark} />
        <Path
          d="M38 34 L39.6 38.4 L44 40 L39.6 41.6 L38 46 L36.4 41.6 L32 40 L36.4 38.4 Z"
          fill={colors.spark}
          opacity="0.8"
        />

        {/* Jar screen: ring around the chosen marble */}
        {chosen ? (
          <Circle cx={chosen.x} cy={chosen.y} r={R + 2.5} fill="none" stroke={colors.primary} strokeWidth="3" />
        ) : null}
      </Svg>

      {/* Tap areas: one invisible button over each marble */}
      {onMarblePress
        ? placed.map((m) => (
            <Pressable
              key={`hit-${m.index}`}
              onPress={() => onMarblePress(m.index)}
              accessibilityRole="button"
              accessibilityLabel={`Marble ${m.index + 1}`}
              style={{
                position: 'absolute',
                left: (m.x - R) * scale,
                top: (m.y - R) * scale,
                width: R * 2 * scale,
                height: R * 2 * scale,
                borderRadius: R * scale,
              }}
            />
          ))
        : null}

      {/* The falling marble: starts above the opening, lands in its spot */}
      {falling ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: (falling.x - R) * scale,
            top: (falling.y - R) * scale,
            width: R * 2 * scale,
            height: R * 2 * scale,
            transform: [
              {
                translateY: fall.interpolate({
                  inputRange: [0, 1],
                  outputRange: [(-falling.y - 30) * scale, 0],
                }),
              },
            ],
          }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${R * 2} ${R * 2}`}>
            <Defs>
              <MarbleGradients uid={dropUid} />
            </Defs>
            <Marble x={R} y={R} r={R} tone={falling.tone} rotate={(falling.index * 137) % 360} sparkle uid={dropUid} />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
