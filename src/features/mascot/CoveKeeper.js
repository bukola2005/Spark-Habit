import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import useSvgId from '@/lib/useSvgId';
import { brand } from '@/theme/tokens';

/**
 * Kai, the cove keeper: Little Cove's mascot. An original character:
 * soft sea-green wavy hair, a cosy blue shirt, and a little journal held
 * close, where every small effort gets written down.
 *
 * `mood`:
 *   'calm'  - eyes open, gentle smile (default)
 *   'happy' - eyes closed in a smile (celebrations, empty states)
 * `variant`:
 *   'bust'  - head and shoulders with the journal (default)
 *   'face'  - just the head, for small spots like a tip card
 */
export default function CoveKeeper({ size = 160, mood = 'calm', variant = 'bust', sparkles = true }) {
  const uid = useSvgId();
  const face = variant === 'face';
  const viewBox = face ? '20 10 160 160' : '0 0 200 220';
  const height = face ? size : (size * 220) / 200;

  return (
    <Svg
      width={size}
      height={height}
      viewBox={viewBox}
      accessibilityRole="image"
      accessibilityLabel="Kai, the Little Cove keeper"
    >
      <Defs>
        <LinearGradient id={`${uid}hair`} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#8DF0D2" />
          <Stop offset="0.55" stopColor="#4FD1B4" />
          <Stop offset="1" stopColor="#2FA9A0" />
        </LinearGradient>
        <LinearGradient id={`${uid}hairBack`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3DBBA6" />
          <Stop offset="1" stopColor="#2A8F92" />
        </LinearGradient>
        <RadialGradient id={`${uid}skin`} cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#FFDCC2" />
          <Stop offset="1" stopColor="#F2BE9C" />
        </RadialGradient>
        <LinearGradient id={`${uid}shirt`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4C74B8" />
          <Stop offset="1" stopColor="#3A5C9A" />
        </LinearGradient>
      </Defs>

      {/* Soft shadow */}
      {face ? null : <Ellipse cx="100" cy="214" rx="62" ry="5" fill={brand.ink} opacity="0.08" />}

      {/* Hair, back layer: soft waves falling to the shoulders */}
      <Path
        d="M46 98 C38 58 66 26 102 26 C140 26 168 56 158 100 C156 116 166 124 160 138 C156 148 146 150 142 142 C140 150 130 154 126 146 L74 146 C70 154 60 150 58 142 C54 150 44 148 40 138 C34 124 46 116 46 98 Z"
        fill={`url(#${uid}hairBack)`}
      />
      {face ? null : (
        <G>
          {/* Neck and shirt */}
          <Rect x="88" y="138" width="24" height="18" rx="8" fill="#EDB592" />
          <Path
            d="M46 214 C46 176 64 154 100 154 C136 154 154 176 154 214 Z"
            fill={`url(#${uid}shirt)`}
          />
          {/* Collar */}
          <Path d="M82 152 L100 172 L92 178 L76 160 Z" fill="#6A92D4" />
          <Path d="M118 152 L100 172 L108 178 L124 160 Z" fill="#6A92D4" />
          <Path d="M100 172 L100 214" stroke="#2F4E86" strokeWidth="1.5" opacity="0.5" />
          {/* The journal, held close */}
          <G transform="rotate(-8 100 192)">
            <Rect x="66" y="172" width="70" height="44" rx="6" fill="#D97A5A" />
            <Rect x="70" y="176" width="62" height="36" rx="4" fill="#E99171" />
            <Rect x="130" y="174" width="5" height="40" rx="2" fill={brand.sand} />
            {/* A little shell on the cover */}
            <Path d="M92 202 C92 190 108 190 108 202 Z" fill={brand.sand} />
            <Path d="M100 202 L96 193 M100 202 L100 191 M100 202 L104 193" stroke="#D99A5B" strokeWidth="1.2" />
          </G>
          {/* Hands */}
          <Ellipse cx="72" cy="196" rx="10" ry="8" fill="#F4C3A2" />
          <Ellipse cx="130" cy="188" rx="10" ry="8" fill="#F4C3A2" />
        </G>
      )}

      {/* Face */}
      <Ellipse cx="100" cy="98" rx="46" ry="44" fill={`url(#${uid}skin)`} />
      {/* Ears */}
      <Ellipse cx="55" cy="102" rx="7" ry="10" fill="#F2BE9C" />
      <Ellipse cx="145" cy="102" rx="7" ry="10" fill="#F2BE9C" />

      {/* Eyes */}
      {mood === 'happy' ? (
        <G stroke={brand.ink} strokeWidth="3.4" strokeLinecap="round" fill="none">
          <Path d="M74 104 Q82 96 90 104" />
          <Path d="M110 104 Q118 96 126 104" />
        </G>
      ) : (
        <G>
          <Ellipse cx="82" cy="103" rx="7" ry="9" fill="#1D4E7E" />
          <Ellipse cx="118" cy="103" rx="7" ry="9" fill="#1D4E7E" />
          <Ellipse cx="82" cy="106" rx="4.5" ry="5" fill="#3FA3D9" />
          <Ellipse cx="118" cy="106" rx="4.5" ry="5" fill="#3FA3D9" />
          <Circle cx="84.5" cy="99.5" r="2.6" fill="#FFFFFF" />
          <Circle cx="120.5" cy="99.5" r="2.6" fill="#FFFFFF" />
          <Circle cx="79.5" cy="107" r="1.2" fill="#FFFFFF" opacity="0.8" />
          <Circle cx="115.5" cy="107" r="1.2" fill="#FFFFFF" opacity="0.8" />
          {/* Soft brows */}
          <Path d="M73 89 Q82 85 90 88" stroke="#2FA9A0" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <Path d="M110 88 Q118 85 127 89" stroke="#2FA9A0" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </G>
      )}

      {/* Blush and smile */}
      <Ellipse cx="70" cy="118" rx="8" ry="4.5" fill="#F28B7A" opacity="0.45" />
      <Ellipse cx="130" cy="118" rx="8" ry="4.5" fill="#F28B7A" opacity="0.45" />
      <Path d="M93 122 Q100 128 107 122" stroke="#9B4E3E" strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Hair, front: a wavy fringe with a side part, swept to the right */}
      <Path
        d="M50 98 C44 58 72 30 104 32 C138 34 162 60 152 96 C148 86 142 80 134 78 C136 86 132 92 126 94 C122 84 114 76 104 74 C102 82 96 88 88 90 C84 84 78 80 70 82 C66 90 58 96 50 98 Z"
        fill={`url(#${uid}hair)`}
      />
      {/* A curl falling over the forehead */}
      <Path d="M100 40 C88 50 84 62 90 76 C92 66 98 58 108 54 Z" fill="#7BE6C9" />
      {/* Waves framing the face, curling at the ends */}
      <Path d="M52 90 C42 106 46 124 56 134 C62 140 66 132 60 128 C56 118 58 104 62 96 Z" fill={`url(#${uid}hair)`} />
      <Path d="M150 88 C160 104 156 124 146 134 C140 140 136 132 142 128 C146 118 144 104 140 96 Z" fill={`url(#${uid}hair)`} />
      {/* Strand lines for texture */}
      <G stroke="#2FA9A0" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.55">
        <Path d="M74 46 C66 56 62 68 64 80" />
        <Path d="M124 44 C134 52 140 62 140 74" />
        <Path d="M112 40 C118 50 120 60 118 70" />
      </G>
      {/* Shine on the hair: little sparkle shapes */}
      <Path d="M80 52 C86 48 94 47 100 48" stroke="#D8FFF2" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
      <Path d="M118 50 L120 55 L125 57 L120 59 L118 64 L116 59 L111 57 L116 55 Z" fill="#E8FFF7" />

      {/* Sparkles around (the twinkle you liked) */}
      {sparkles ? (
        <G>
          <Path
            d="M172 54 L175.5 64 L186 67.5 L175.5 71 L172 81 L168.5 71 L158 67.5 L168.5 64 Z"
            fill="none"
            stroke={brand.sky}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <Circle cx="182" cy="90" r="3" fill="none" stroke={brand.sky} strokeWidth="2" />
          <Path d="M28 40 L30 46 L36 48 L30 50 L28 56 L26 50 L20 48 L26 46 Z" fill={brand.sun} />
        </G>
      ) : null}
    </Svg>
  );
}
