import { Circle, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { habitColors } from '@/theme/tokens';

/**
 * A glass "cat's-eye" marble, like the reference photo: tinted see-through
 * glass, a swirling ribbon of colour inside, a bright reflection, and an
 * occasional tiny sparkle.
 *
 * Drawn at radius 10 and then scaled, so the same shapes work for a small
 * marble in the jar or a big one on a detail screen.
 */

/** Mix a hex colour towards white (amount > 0) or black (amount < 0). */
export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const mix = (c) => Math.round(c + (target - c) * Math.abs(amount));
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/**
 * The gradients every marble uses, one set per habit colour.
 * Render once inside the SVG's <Defs>, and pass the same `uid` to each
 * Marble in that SVG (see useSvgId).
 */
export function MarbleGradients({ uid = '' }) {
  return Object.entries(habitColors).map(([name, hex]) => [
    // Glass body: pale and bright towards the light, deeper at the rim.
    <RadialGradient key={`g-${name}`} id={`${uid}glass-${name}`} cx="38%" cy="32%" r="80%">
      <Stop offset="0" stopColor={shade(hex, 0.82)} />
      <Stop offset="0.55" stopColor={shade(hex, 0.45)} />
      <Stop offset="1" stopColor={shade(hex, -0.1)} />
    </RadialGradient>,
    // The swirl ribbon: vivid in the middle.
    <LinearGradient key={`r-${name}`} id={`${uid}ribbon-${name}`} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor={shade(hex, 0.35)} />
      <Stop offset="0.5" stopColor={hex} />
      <Stop offset="1" stopColor={shade(hex, -0.35)} />
    </LinearGradient>,
  ]);
}

export default function Marble({ x, y, r = 10, tone = 'sage', rotate = 0, sparkle = false, uid = '' }) {
  const s = r / 10;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Circle r="10" fill={`url(#${uid}glass-${tone})`} opacity="0.95" />
      {/* The swirl, rotated so marbles don't all look identical */}
      <G transform={`rotate(${rotate})`}>
        <Path
          d="M-2 -9.2 C5 -7 7 -2 2 2.5 C-2 6 -0.5 8.6 3 9.2 C-4 9.3 -7.5 5 -3.5 0.5 C0 -3.2 -0.5 -6.8 -2 -9.2 Z"
          fill={`url(#${uid}ribbon-${tone})`}
          opacity="0.9"
        />
        <Path d="M-7.5 2 C-6 5 -3.5 6.5 -1 6.8 C-4 7.8 -7 6.2 -7.5 2 Z" fill="#FFFFFF" opacity="0.35" />
      </G>
      {/* Glass rim and reflections */}
      <Circle r="9.6" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.8" />
      <Ellipse cx="-3.6" cy="-4.4" rx="3" ry="1.9" fill="#FFFFFF" opacity="0.8" transform="rotate(-30 -3.6 -4.4)" />
      <Ellipse cx="4.5" cy="5.5" rx="1.4" ry="0.8" fill="#FFFFFF" opacity="0.35" />
      {sparkle ? (
        <Path d="M3.5 -1.5 L4.1 0.4 L6 1 L4.1 1.6 L3.5 3.5 L2.9 1.6 L1 1 L2.9 0.4 Z" fill="#FFFFFF" />
      ) : null}
    </G>
  );
}
