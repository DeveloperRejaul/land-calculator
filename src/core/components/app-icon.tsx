import React from 'react';
import Svg, {Circle, Defs, G, Polygon, RadialGradient, Rect, Stop} from 'react-native-svg';

/** The Land Calculator app icon, drawn from the same artwork as the launcher icon. */
export default function AppIcon({size = 64, id = 'appicon'}: {size?: number; id?: string}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Defs>
        <RadialGradient id={id} cx="85%" cy="0%" r="130%">
          <Stop offset="0" stopColor="#23A07A" />
          <Stop offset="0.55" stopColor="#0B3D2E" />
          <Stop offset="1" stopColor="#06201A" />
        </RadialGradient>
      </Defs>
      <Rect width={512} height={512} fill={`url(#${id})`} />
      {[230, 170, 110].map(r => (
        <Circle key={r} cx={256} cy={256} r={r} fill="none" stroke="#fff" strokeOpacity={0.1} strokeWidth={4} />
      ))}
      <Polygon
        points="130,190 332,140 392,300 262,392 120,330"
        fill="#C8F03C"
        stroke="#C8F03C"
        strokeWidth={18}
        strokeLinejoin="round"
      />
      <G fill="#0B3D2E" stroke="#fff" strokeWidth={8}>
        {[[130, 190], [332, 140], [392, 300], [262, 392], [120, 330]].map(([x, y]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={17} />
        ))}
      </G>
    </Svg>
  );
}
