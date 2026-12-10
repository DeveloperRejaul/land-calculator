import React from 'react';
import {Pressable, StyleSheet, Switch, View} from 'react-native';
import type {TabScreenProps} from '../navigation/types';
import {useApp, useI18n} from '../AppContext';
import {LANGUAGES} from '../i18n';
import {LIME} from '../theme/theme';
import Screen from '../components/Screen';
import Txt from '../components/Txt';
import Icon from '../components/Icon';
import {Card, SectionLabel} from '../components/ui';
import {Reveal} from '../components/anim';

export default function SettingsScreen({navigation}: TabScreenProps<'Settings'>) {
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
          <Switch
            accessibilityLabel={t('darkMode')}
            value={dark}
            onValueChange={toggleDark}
            trackColor={{false: '#B9C4BE', true: c.primary}}
            thumbColor={dark ? LIME : '#FFFFFF'}
          />
        </View>
      </Card>
      </Reveal>

      <Reveal index={2}>
      <SectionLabel>{t('more')}</SectionLabel>
      <Card style={styles.group}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('About')}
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
          onPress={() => navigation.navigate('Privacy')}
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
