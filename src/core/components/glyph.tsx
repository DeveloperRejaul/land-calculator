import React from 'react';
import Svg, {Path, Text as SvgText} from 'react-native-svg';
import type {Shape} from '@src/core/utils/shapes';

type GlyphProps = {
  shape: Shape;
  size?: number;
  strokeWidth?: number;
  showLabels?: boolean;
  width?: number;
  height?: number;
};

/** A shape drawn in a 64×64 box; optionally with dimension labels. */
export default function Glyph({
  shape,
  size = 40,
  strokeWidth = 4,
  showLabels = false,
  width,
  height,
}: GlyphProps) {
  const fill = shape.ring ? `${shape.color}55` : `${shape.color}33`;
  return (
    <Svg
      width={width || size}
      height={height || size}
      viewBox="0 0 64 64"
      style={showLabels ? {overflow: 'visible'} : undefined}>
      <Path
        d={shape.d}
        fill={fill}
        fillRule="evenodd"
        stroke={shape.color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {showLabels &&
        shape.labels.map(l => (
          <SvgText
            key={`${l.x}-${l.y}-${l.t}`}
            x={l.x}
            y={l.y}
            fontSize={5.2}
            fontWeight="bold"
            fill={shape.color}
            textAnchor="middle">
            {l.t}
          </SvgText>
        ))}
    </Svg>
  );
}
