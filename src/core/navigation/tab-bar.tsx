import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {PressableScale, SPRING} from '@src/core/components/anim';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {router} from '@src/core/navigation/router';
import type {TabParamList} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import Icon from '@src/core/components/icon';
import Txt from '@src/core/components/txt';

const TABS: Record<string, {icon: string; label: string}> = {
  Home: {icon: 'tabHome', label: 'home'},
  Converter: {icon: 'tabConvert', label: 'conv'},
  Saved: {icon: 'tabSaved', label: 'saved'},
  Settings: {icon: 'tabSettings', label: 'settings'},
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
              router.tab(route.name as keyof TabParamList);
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
              <Icon
                name={tab.icon}
                size={24}
                strokeWidth={focused ? 2.2 : 1.8}
                filled={focused}
                color={focused ? ON_LIME : idle}
              />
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
