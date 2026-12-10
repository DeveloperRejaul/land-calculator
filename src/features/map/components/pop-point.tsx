import React from 'react';
import {Circle} from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {SPRING} from '@src/core/components/anim';
import {AMBER} from '@src/features/map/constants';
import type {Point} from '@src/features/map/types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A boundary point that springs from nothing to full size when placed. */
export default function PopPoint({x, y}: Point) {
  const r = useSharedValue(0);
  React.useEffect(() => {
    r.value = withSpring(9, {...SPRING, damping: 9});
  }, [r]);
  const animatedProps = useAnimatedProps(() => ({r: r.value}));
  return (
    <AnimatedCircle
      cx={x}
      cy={y}
      animatedProps={animatedProps}
      fill="#fff"
      stroke={AMBER}
      strokeWidth={4}
    />
  );
}
