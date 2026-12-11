import { Circle, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { shade } from '@/lib/color';
import { habitColors } from '@/theme/tokens';

/**
 * A scallop shell: one shell is one day you did one habit, in that
 * habit's colour. Drawn around (0, 0) at "radius" 10 and then scaled, so
 * the same shape works tiny in the tide pool or big on a detail card.
 */

// The fan's scalloped outer edge and its ribs, worked out once.
const EDGE = (() => {
  const cy = 2;
  const steps = 8;
  const from = 200; // degrees; 270 is straight up
  const to = 340;
  const at = (deg, r) => {
    const a = (deg * Math.PI) / 180;
    return [Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const points = Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps, 10.2));
  let d = `M-2.6 8 L${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < steps; i++) {
    const [qx, qy] = at(from + ((to - from) * (i + 0.5)) / steps, 12.2);
    const [x, y] = points[i + 1];
    d += ` Q${qx.toFixed(2)} ${qy.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ' L2.6 8 Z';
  const ribs = points
    .slice(1, -1)
    .map(([x, y]) => `M0 7 L${(x * 0.86).toFixed(2)} ${(cy + (y - cy) * 0.86).toFixed(2)}`)
    .join(' ');
  return { d, ribs };
})();

/**
 * The gradients every shell uses, one per habit colour. Render once inside
 * the SVG's <Defs>, and pass the same `uid` to each Shell (see useSvgId).
 */
export function ShellGradients({ uid = '' }) {
  return Object.entries(habitColors).map(([name, hex]) => (
    <RadialGradient key={name} id={`${uid}shell-${name}`} cx="50%" cy="15%" r="95%">
      <Stop offset="0" stopColor={shade(hex, 0.7)} />
      <Stop offset="0.55" stopColor={shade(hex, 0.2)} />
      <Stop offset="1" stopColor={shade(hex, -0.12)} />
    </RadialGradient>
  ));
}

export default function Shell({ x = 0, y = 0, r = 10, tone = 'seaglass', rotate = 0, uid = '', shine = false }) {
  const hex = habitColors[tone] ?? habitColors.seaglass;
  const line = shade(hex, -0.3);
  return (
    <G transform={`translate(${x} ${y}) rotate(${rotate}) scale(${r / 10})`}>
      {/* Soft shadow on the pool floor */}
      <Path d={EDGE.d} fill="#0E2A3D" opacity="0.16" transform="translate(0.8 1.4)" />
      <Path d={EDGE.d} fill={`url(#${uid}shell-${tone})`} stroke={line} strokeWidth="0.7" strokeLinejoin="round" />
      <Path d={EDGE.ribs} stroke={line} strokeWidth="0.8" strokeLinecap="round" opacity="0.5" fill="none" />
      {/* The little hinge "ears" */}
      <Path
        d="M-4.2 6.4 L4.2 6.4 L3.2 9.6 L-3.2 9.6 Z"
        fill={shade(hex, 0.1)}
        stroke={line}
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      <Path
        d="M-5.5 -5 C-3 -7.6 2 -8.2 5 -6.2"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
      {shine ? (
        <Path d="M5 -9 L5.7 -7.2 L7.5 -6.5 L5.7 -5.8 L5 -4 L4.3 -5.8 L2.5 -6.5 L4.3 -7.2 Z" fill="#FFFFFF" />
      ) : null}
    </G>
  );
}

/** The gradient pearls use. Render once inside <Defs>, like ShellGradients. */
export function PearlGradient({ uid = '' }) {
  return (
    <RadialGradient id={`${uid}pearl`} cx="38%" cy="32%" r="75%">
      <Stop offset="0" stopColor="#FFFFFF" />
      <Stop offset="0.55" stopColor="#F3EEF6" />
      <Stop offset="1" stopColor="#C8C0D6" />
    </RadialGradient>
  );
}

/** A pearl: one for every day you did all of your habits. */
export function Pearl({ x = 0, y = 0, r = 5, uid = '' }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${r / 5})`}>
      <Circle cx="0.6" cy="1.2" r="5" fill="#0E2A3D" opacity="0.2" />
      <Circle r="5" fill={`url(#${uid}pearl)`} />
      <Circle cx="-1.6" cy="-1.8" r="1.4" fill="#FFFFFF" opacity="0.95" />
    </G>
  );
}
