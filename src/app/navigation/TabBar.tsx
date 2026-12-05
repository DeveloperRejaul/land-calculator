import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {PressableScale, SPRING} from '../components/anim';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useApp, useI18n} from '../AppContext';
import {LIME, ON_LIME} from '../theme/theme';
import Icon from '../components/Icon';
import Txt from '../components/Txt';

const TABS: Record<string, {icon: string; label: string}> = {
  Home: {icon: 'home', label: 'home'},
  Converter: {icon: 'convert', label: 'conv'},
  Saved: {icon: 'bookmark', label: 'saved'},
  Settings: {icon: 'sliders', label: 'settings'},
};

/** Floating pill tab bar. */
export default function TabBar({state, navigation}: BottomTabBarProps) {
  const {c, dark} = useApp();
  const idle = dark ? '#C9D6CF' : c.mute;
  const {t} = useI18n();
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const count = state.routes.length;
  // Slot width = bar width minus the 1px borders and 8px padding on each side.
  const slot = barWidth > 0 ? (barWidth - 18) / count : 0;
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withSpring(state.index * slot, SPRING);
  }, [state.index, slot, x]);
  const indicator = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, {bottom: 16 + insets.bottom}]}>
      <View
        style={[
          styles.bar,
          {backgroundColor: c.tab, borderColor: c.line},
          !dark && styles.barLight,
        ]}
        onLayout={e => setBarWidth(e.nativeEvent.layout.width)}>
        {slot > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.indicator, {width: slot - 4}, indicator]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };
          return (
            <PressableScale
              key={route.key}
              scaleTo={0.9}
              accessibilityRole="tab"
              accessibilityState={{selected: focused}}
              accessibilityLabel={t(tab.label)}
              onPress={onPress}
              style={styles.tab}>
              <Icon name={tab.icon} size={22} color={focused ? ON_LIME : idle} />
              <Txt bold size={11} color={focused ? ON_LIME : idle} numberOfLines={1}>
                {t(tab.label)}
              </Txt>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {position: 'absolute', left: 16, right: 16},
  bar: {
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 10},
  },
  barLight: {shadowOpacity: 0.12, elevation: 8},
  indicator: {
    position: 'absolute',
    left: 10,
    top: 7,
    height: 52,
    borderRadius: 26,
    backgroundColor: LIME,
  },
  tab: {
    flex: 1,
    height: 52,
    marginHorizontal: 2,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
});
