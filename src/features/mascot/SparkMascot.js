import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, LinearGradient, Stop } from 'react-native-svg';

import useSvgId from '@/lib/useSvgId';
import { colors } from '@/theme/tokens';

/**
 * Spark: the Spark Habit mascot.
 * A soft green glass marble with a sprout on top and a gentle glow inside,
 * based on the character in the AI concept board.
 *
 * `mood` will drive expressions later (lively, resting, cloudy, welcoming).
 * For now only "happy" is drawn.
 */
export default function SparkMascot({ size = 160 }) {
  const uid = useSvgId();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      accessibilityRole="image"
      accessibilityLabel="Spark, the Spark Habit mascot"
    >
      <Defs>
        {/* Glass body: light top-left, deeper green at the edges */}
        <RadialGradient id={`${uid}body`} cx="38%" cy="32%" r="78%">
          <Stop offset="0" stopColor="#F2F7EA" />
          <Stop offset="0.45" stopColor="#C4D8B0" />
          <Stop offset="1" stopColor="#7FA06C" />
        </RadialGradient>
        {/* Warm glow from inside, near the bottom */}
        <RadialGradient id={`${uid}glow`} cx="50%" cy="78%" r="55%">
          <Stop offset="0" stopColor="#FFF1CC" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FFF1CC" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`${uid}leaf`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#9DC27F" />
          <Stop offset="1" stopColor="#5E8A49" />
        </LinearGradient>
      </Defs>

      {/* Shadow on the ground */}
      <Ellipse cx="100" cy="186" rx="58" ry="8" fill="#5B4A2C" opacity="0.12" />

      {/* Sprout */}
      <Path d="M100 52 C100 42 101 36 104 30" stroke="#6E9257" strokeWidth="4" strokeLinecap="round" fill="none" />
      <Path d="M103 32 C88 16 70 20 66 28 C78 36 94 38 103 32 Z" fill={`url(#${uid}leaf)`} />
      <Path d="M105 31 C116 14 136 14 142 22 C132 32 114 36 105 31 Z" fill={`url(#${uid}leaf)`} />

      {/* Body */}
      <Circle cx="100" cy="118" r="68" fill={`url(#${uid}body)`} />
      <Circle cx="100" cy="118" r="68" fill={`url(#${uid}glow)`} />
      <Circle cx="100" cy="118" r="68" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />

      {/* Reflections */}
      <Path d="M52 98 C56 78 72 62 92 57" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.7" fill="none" />
      <Ellipse cx="138" cy="84" rx="7" ry="4" fill="#FFFFFF" opacity="0.6" />

      {/* Face */}
      <G stroke={colors.primary} strokeWidth="4" strokeLinecap="round" fill="none">
        <Path d="M70 118 Q79 108 88 118" />
        <Path d="M112 118 Q121 108 130 118" />
        <Path d="M90 132 Q100 142 110 132" />
      </G>
      <Ellipse cx="66" cy="134" rx="9" ry="5" fill="#F2A99A" opacity="0.55" />
      <Ellipse cx="134" cy="134" rx="9" ry="5" fill="#F2A99A" opacity="0.55" />

      {/* Spark */}
      <Path d="M156 34 L160 46 L172 50 L160 54 L156 66 L152 54 L140 50 L152 46 Z" fill={colors.spark} />
      <Path d="M172 70 L174 75 L179 77 L174 79 L172 84 L170 79 L165 77 L170 75 Z" fill={colors.spark} opacity="0.8" />
    </Svg>
  );
}
