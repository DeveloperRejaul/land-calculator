import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import type {DrawerContentComponentProps} from '@react-navigation/drawer';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useApp, useI18n} from '@src/core/store/use-app';
import {PRO_COMING_SOON} from '@src/core/config';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import AppIcon from '@src/core/components/app-icon';
import Icon from '@src/core/components/icon';
import {APP_VERSION_LABEL} from '@src/core/utils/app-version';
import Txt from '@src/core/components/txt';
import {router} from '@src/core/navigation/router';
import type {TabParamList} from '@src/core/navigation/types';

// target: [route in the tab navigator] or a root stack screen.
type DrawerItem = {
  key: string;
  icon: string;
  label: string;
  tab?: string;
  stack?: string;
};

const ITEMS: DrawerItem[] = [
  {key: 'home', icon: 'home', label: 'home', tab: 'Home'},
  {key: 'conv', icon: 'convert', label: 'conv', tab: 'Converter'},
  {key: 'units', icon: 'book', label: 'unitsT', stack: 'Units'},
  {key: 'saved', icon: 'bookmark', label: 'savedT', tab: 'Saved'},
  {key: 'settings', icon: 'sliders', label: 'settings', tab: 'Settings'},
  {key: 'about', icon: 'info', label: 'about', stack: 'About'},
  {key: 'privacy', icon: 'shield', label: 'privacy', stack: 'Privacy'},
];

export default function DrawerContent({state}: DrawerContentComponentProps) {
  const {c, showSoon} = useApp();
  const {t} = useI18n();
  const insets = useSafeAreaInsets();
  const tabState = state.routes[state.index]?.state;
  const currentTab = tabState?.routes?.[tabState.index ?? 0]?.name ?? 'Home';

  const go = (item: DrawerItem) => {
    router.closeDrawer();
    if (item.tab) {
      router.tab(item.tab as keyof TabParamList);
    } else if (item.stack) {
      router.push(item.stack);
    }
  };

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: c.solid,
          borderRightColor: c.line,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 20,
        },
      ]}>
      <View style={styles.brand}>
        <View style={styles.mark}>
          <AppIcon size={48} id="drawericon" />
        </View>
        <View style={styles.flex}>
          <Txt bold latin size={17}>
            {t('appName')}
          </Txt>
          <Txt mute size={12.5} numberOfLines={2}>
            {t('tagline')}
          </Txt>
        </View>
      </View>
      <View style={[styles.divider, {backgroundColor: c.line}]} />

      {ITEMS.map(item => {
        const active = item.tab && item.tab === currentTab;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            onPress={() => go(item)}
            style={[styles.item, active && {backgroundColor: LIME}]}>
            <Icon name={item.icon} size={22} color={active ? ON_LIME : c.ink} />
            <Txt bold size={16} color={active ? ON_LIME : c.ink}>
              {t(item.label)}
            </Txt>
          </Pressable>
        );
      })}

      <View style={styles.flex} />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          router.closeDrawer();
          if (PRO_COMING_SOON) {
            showSoon();
          } else {
            router.push('Pro');
          }
        }}
        style={styles.pro}>
        <Icon name="crown" size={30} color={ON_LIME} />
        <View style={styles.flex}>
          <Txt bold size={16} color={ON_LIME}>
            {t('proTitle')}
          </Txt>
          <Txt size={12.5} color="rgba(6,16,12,0.75)">
            {t('proSub')}
          </Txt>
        </View>
      </Pressable>
      <Txt mute size={12.5} style={styles.version}>
        {APP_VERSION_LABEL}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, paddingHorizontal: 16, borderRightWidth: 1, borderTopRightRadius: 32, borderBottomRightRadius: 32},
  flex: {flex: 1},
  brand: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, paddingBottom: 22},
  mark: {width: 48, height: 48, borderRadius: 15, overflow: 'hidden'},
  divider: {height: 1, marginHorizontal: 4, marginBottom: 12},
  item: {height: 52, borderRadius: 26, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 16},
  pro: {backgroundColor: LIME, borderRadius: 26, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14},
  version: {marginTop: 14, textAlign: 'center'},
});
