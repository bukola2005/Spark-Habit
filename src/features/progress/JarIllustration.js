import { useMemo } from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { colors, habitColors } from '@/theme/tokens';

/**
 * The Progress Jar, drawn with SVG so the marbles reflect a real count.
 *
 * SVG draws shapes from coordinates. Everything here lives on a
 * 200 × 230 "canvas" (the viewBox), which is then scaled to `size` pixels,
 * so the jar stays sharp at any size.
 *
 * Marbles are packed in staggered rows from the bottom up (like real
 * marbles settling) and clipped to the jar's shape.
 *
 * `marbles` is a list of habit colour names (e.g. ['sage', 'sky', …]),
 * oldest first, so each marble shows which habit it came from.
 */

/** Mix a hex colour towards white (amount > 0) or black (amount < 0). */
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const mix = (c) => Math.round(c + (target - c) * Math.abs(amount));
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const VIEW_W = 200;
const VIEW_H = 230;
const R = 12.5; // marble radius in canvas units

// The glass body outline: shoulders under the neck, rounded base.
const BODY =
  'M64 50 C64 60 32 62 32 88 L32 198 C32 214 44 222 60 222 L140 222 ' +
  'C156 222 168 214 168 198 L168 88 C168 62 136 60 136 50 Z';

/** Every marble position the jar can hold, bottom row first. */
function marbleSlots() {
  const slots = [];
  const left = 34;
  const right = 166;
  const rowStep = R * 1.74; // hexagonal packing: rows overlap a little
  for (let row = 0; ; row++) {
    const y = 220 - R - row * rowStep;
    if (y < 78) break; // stop below the shoulders
    const offset = row % 2 ? R : 0;
    for (let x = left + R + offset; x <= right - R; x += R * 2) {
      // A tiny, repeatable wobble so rows don't look machine-perfect.
      const wobble = Math.sin(row * 7.3 + x * 0.91) * 1.6;
      slots.push({ x: x + wobble, y: y + wobble * 0.6 });
    }
  }
  return slots;
}

const SLOTS = marbleSlots();

/** The most marbles one jar can show. */
export const JAR_CAPACITY = SLOTS.length;

export default function JarIllustration({ marbles = [], size = 180 }) {
  // useMemo: only recalculate positions when the marbles actually change.
  const placed = useMemo(
    () =>
      marbles.slice(0, JAR_CAPACITY).map((tone, i) => ({ ...SLOTS[i], tone })),
    [marbles],
  );

  return (
    <Svg
      width={size}
      height={(size * VIEW_H) / VIEW_W}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      accessibilityRole="image"
      accessibilityLabel={`Progress jar holding ${marbles.length} marbles`}
    >
      <Defs>
        {/* One glassy gradient per habit colour: light top-left, deeper edge */}
        {Object.entries(habitColors).map(([name, hex]) => (
          <RadialGradient key={name} id={`m-${name}`} cx="35%" cy="30%" r="75%">
            <Stop offset="0" stopColor={shade(hex, 0.7)} />
            <Stop offset="0.45" stopColor={shade(hex, 0.15)} />
            <Stop offset="1" stopColor={shade(hex, -0.3)} />
          </RadialGradient>
        ))}
        <RadialGradient id="glass" cx="50%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#F1EADB" stopOpacity="0.35" />
        </RadialGradient>
        <ClipPath id="inside">
          <Path d={BODY} />
        </ClipPath>
      </Defs>

      {/* Soft shadow on the "table" */}
      <Ellipse cx="100" cy="224" rx="78" ry="6" fill="#5B4A2C" opacity="0.10" />

      {/* Glass body */}
      <Path d={BODY} fill="url(#glass)" />

      {/* Marbles, clipped so none poke outside the glass */}
      <G clipPath="url(#inside)">
        {placed.map((m, i) => (
          <G key={i}>
            <Circle cx={m.x} cy={m.y} r={R} fill={`url(#m-${m.tone})`} />
            <Ellipse
              cx={m.x - R * 0.35}
              cy={m.y - R * 0.42}
              rx={R * 0.28}
              ry={R * 0.18}
              fill="#FFFFFF"
              opacity="0.75"
            />
          </G>
        ))}
      </G>

      {/* Glass outline and reflections, drawn over the marbles */}
      <Path d={BODY} fill="none" stroke="#CDBF9F" strokeWidth="2" opacity="0.9" />
      <Path
        d="M44 96 C42 120 42 170 46 196"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
      <Path
        d="M152 104 C154 130 154 160 152 178"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
        fill="none"
      />

      {/* Neck and lid */}
      <Rect x="66" y="36" width="68" height="16" rx="4" fill="url(#glass)" stroke="#CDBF9F" strokeWidth="2" />
      <Rect x="58" y="14" width="84" height="24" rx="7" fill="#A8977A" />
      <Rect x="58" y="14" width="84" height="8" rx="4" fill="#BBAA8B" />

      {/* Little spark on the lid */}
      <Path
        d="M150 4 L153 13 L162 16 L153 19 L150 28 L147 19 L138 16 L147 13 Z"
        fill={colors.spark}
      />
    </Svg>
  );
}
