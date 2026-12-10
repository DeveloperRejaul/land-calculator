import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {TabScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LANGUAGES} from '@src/core/i18n';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import ToggleSwitch from '@src/core/components/toggle-switch';
import {Card, SectionLabel} from '@src/core/components/ui';
import {Reveal} from '@src/core/components/anim';

export default function SettingsScreen(_props: TabScreenProps<'Settings'>) {
  const {c, dark, toggleDark} = useApp();
  const {t, lang, i18n} = useI18n();

  return (
    <Screen tabBarSpace>
      <Txt bold size={28} style={styles.h1}>
        {t('settings')}
      </Txt>

      <Reveal index={0}>
      <SectionLabel style={styles.first}>{t('language')}</SectionLabel>
      <Card style={styles.group}>
        {LANGUAGES.map((l, i) => {
          const active = l.code === lang;
          return (
            <Pressable
              key={l.code}
              accessibilityRole="radio"
              accessibilityState={{selected: active}}
              onPress={() => i18n.changeLanguage(l.code)}
              style={[
                styles.row,
                i < LANGUAGES.length - 1 && {borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth},
              ]}>
              <Txt bold size={16}>
                {l.name}
              </Txt>
              <View style={[styles.radio, {borderColor: active ? c.pt : c.line}]}>
                {active ? <View style={[styles.dot, {backgroundColor: c.pt}]} /> : null}
              </View>
            </Pressable>
          );
        })}
      </Card>
      </Reveal>

      <Reveal index={1}>
      <SectionLabel>{t('appearance')}</SectionLabel>
      <Card style={styles.group}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Icon name="moon" size={22} color={c.ink} />
            <Txt bold size={16}>
              {t('darkMode')}
            </Txt>
          </View>
          <ToggleSwitch
            accessibilityLabel={t('darkMode')}
            value={dark}
            onValueChange={toggleDark}
          />
        </View>
      </Card>
      </Reveal>

      <Reveal index={2}>
      <SectionLabel>{t('more')}</SectionLabel>
      <Card style={styles.group}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('About')}
          style={[styles.row, {borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth}]}>
          <View style={styles.rowLeft}>
            <Icon name="info" size={22} color={c.ink} />
            <Txt bold size={16}>
              {t('about')}
            </Txt>
          </View>
          <Icon name="chev" size={20} color={c.mute} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('Privacy')}
          style={styles.row}>
          <View style={styles.rowLeft}>
            <Icon name="shield" size={22} color={c.ink} />
            <Txt bold size={16}>
              {t('privacy')}
            </Txt>
          </View>
          <Icon name="chev" size={20} color={c.mute} />
        </Pressable>
      </Card>
      </Reveal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: {marginTop: 6},
  first: {marginTop: 18},
  group: {paddingVertical: 0, paddingHorizontal: 16},
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {flexDirection: 'row', alignItems: 'center', gap: 12},
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {width: 10, height: 10, borderRadius: 5},
});
