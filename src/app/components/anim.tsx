import React, {useEffect, useState} from 'react';
import {Pressable} from 'react-native';
import type {GestureResponderEvent, PressableProps, StyleProp, ViewStyle} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  cancelAnimation,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SPRING = {damping: 14, stiffness: 220, mass: 0.7};

/** Fade + rise on mount. `index` staggers siblings (capped so lists stay snappy). */
export function Reveal({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.delay(Math.min(index, 9) * 60)
        .duration(420)
        .easing(Easing.out(Easing.cubic))}>
      {children}
    </Animated.View>
  );
}

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** Scale while the finger is down. */
  scaleTo?: number;
};

/** Pressable that springs down on touch and back on release. */
export function PressableScale({
  style,
  children,
  scaleTo = 0.96,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({transform: [{scale: scale.value}]}));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e: GestureResponderEvent) => {
        scale.value = withSpring(scaleTo, SPRING);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        scale.value = withSpring(1, SPRING);
        onPressOut?.(e);
      }}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}

/**
 * Smoothly counts a number towards `target`.
 * The tween runs on the UI thread; a worklet reaction reports each frame back
 * to React so the formatted text can render it. A timer guarantees the exact
 * final value even if the animation is interrupted.
 */
export function useAnimatedNumber(target: number, duration = 520): number {
  const safe = Number.isFinite(target) ? target : 0;
  const progress = useSharedValue(safe);
  const [shown, setShown] = useState(safe);

  useEffect(() => {
    progress.value = withTiming(safe, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
    const settle = setTimeout(() => setShown(safe), duration + 60);
    return () => clearTimeout(settle);
  }, [safe, duration, progress]);

  useAnimatedReaction(
    () => progress.value,
    (value, previous) => {
      if (previous !== null && value !== previous) {
        scheduleOnRN(setShown, value);
      }
    },
  );

  return shown;
}

/** Gentle up/down bobbing, forever. */
export function Float({
  children,
  distance = 6,
  duration = 1800,
  style,
}: {
  children?: React.ReactNode;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const y = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    y.value = withRepeat(
      withSequence(
        withTiming(-distance, {duration, easing: ease}),
        withTiming(0, {duration, easing: ease}),
      ),
      -1,
    );
    return () => cancelAnimation(y);
  }, [distance, duration, y]);
  const animated = useAnimatedStyle(() => ({transform: [{translateY: y.value}]}));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** Endless slow rotation. */
export function Spin({
  children,
  duration = 40000,
  style,
}: {
  children?: React.ReactNode;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const deg = useSharedValue(0);
  useEffect(() => {
    deg.value = withRepeat(
      withTiming(360, {duration, easing: Easing.linear}),
      -1,
      false,
    );
    return () => cancelAnimation(deg);
  }, [duration, deg]);
  const animated = useAnimatedStyle(() => ({
    transform: [{rotate: `${deg.value}deg`}],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** Soft breathing glow (opacity + scale), forever. */
export function Pulse({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, {duration: 2400, easing: Easing.inOut(Easing.sin)}),
      -1,
      true,
    );
    return () => cancelAnimation(t);
  }, [t]);
  const animated = useAnimatedStyle(() => ({
    opacity: 0.65 + t.value * 0.35,
    transform: [{scale: 0.94 + t.value * 0.12}],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
