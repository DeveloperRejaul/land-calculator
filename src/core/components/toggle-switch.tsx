import React, {useEffect} from 'react';
import {Pressable, StyleSheet} from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {useApp} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import {SPRING} from '@src/core/components/anim';
import Icon from '@src/core/components/icon';

const W = 62;
const H = 34;
const PAD = 3;
const THUMB = H - PAD * 2;

type Props = {
  value: boolean;
  onValueChange: () => void;
  accessibilityLabel?: string;
  /** Icon shown on the thumb when on / off (defaults to moon / sun). */
  onIcon?: string;
  offIcon?: string;
};

/** Pill toggle with a springy thumb, a colour-fading track and an icon in the thumb. */
export default function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
  onIcon = 'moon',
  offIcon = 'sun',
}: Props) {
  const {c} = useApp();
  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, SPRING);
  }, [value, progress]);

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], ['#C5D0CA', c.primary]),
  }));
  const thumb = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], ['#FFFFFF', LIME]),
    transform: [{translateX: interpolate(progress.value, [0, 1], [0, W - THUMB - PAD * 2])}],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{checked: value}}
      onPress={onValueChange}
      hitSlop={8}>
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.thumb, thumb]}>
          <Icon
            name={value ? onIcon : offIcon}
            size={16}
            strokeWidth={2.2}
            color={value ? ON_LIME : '#6B7A72'}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {width: W, height: H, borderRadius: H / 2, padding: PAD, justifyContent: 'center'},
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
    elevation: 3,
  },
});
