import React, {useMemo, useState} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import type {RootScreenProps} from '../navigation/types';
import {useApp, useI18n} from '../AppContext';
import {fontFor} from '../theme/theme';
import {fmt} from '../lib/format';
import {UNITS, unitLabel} from '../lib/units';
import Screen from '../components/Screen';
import Txt from '../components/Txt';
import Icon from '../components/Icon';
import {Card, Header} from '../components/ui';
import {Reveal} from '../components/anim';

export default function UnitsScreen({navigation}: RootScreenProps<'Units'>) {
  const {c} = useApp();
  const {t, lang} = useI18n();
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return UNITS.filter(
      u => !needle || `${u.en} ${u.bn} ${u.hi} ${u.id}`.toLowerCase().includes(needle),
    );
  }, [q]);

  return (
    <Screen>
      <Header title={t('unitsT')} backLabel={t('back')} onBack={() => navigation.goBack()} />
      <Txt mute style={styles.sub}>
        {t('unitsSub')}
      </Txt>
      <View style={[styles.search, {backgroundColor: c.surface, borderColor: c.line}]}>
        <Icon name="search" size={20} color={c.mute} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={t('search')}
          placeholderTextColor={c.mute}
          accessibilityLabel={t('search')}
          style={[styles.input, {color: c.ink, fontFamily: fontFor(lang, false)}]}
        />
      </View>
      <View style={styles.list}>
        {list.map((u, index) => (
          <Reveal key={u.id} index={index}>
          <Card style={styles.item}>
            <View style={styles.itemHead}>
              <Txt bold size={17}>
                {`1 ${unitLabel(u.id, lang)}`}
              </Txt>
              <Txt mute size={13}>
                {lang === 'en' ? u.bn : u.en}
              </Txt>
            </View>
            <View style={styles.pills}>
              <View style={[styles.pill, {backgroundColor: c.soft}]}>
                <Txt bold size={13.5} color={c.pt}>
                  {`${fmt(u.f, lang)} ${unitLabel('sqft', lang)}`}
                </Txt>
              </View>
              <View style={[styles.pill, {borderColor: c.line, borderWidth: 1}]}>
                <Txt bold size={13.5}>
                  {`${fmt(u.f / 10.7639, lang)} ${unitLabel('sqm', lang)}`}
                </Txt>
              </View>
            </View>
          </Card>
          </Reveal>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {marginBottom: 14},
  search: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  input: {flex: 1, fontSize: 16, padding: 0},
  list: {marginTop: 14, gap: 10},
  item: {padding: 16},
  itemHead: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline'},
  pills: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10},
  pill: {paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12},
});
