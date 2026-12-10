import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {TabScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME} from '@src/core/theme/theme';
import {cleanDecimal, fmt, parseNumber} from '@src/core/utils/format';
import {convert, unitLabel} from '@src/core/utils/units';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import {Card, Field, SectionLabel, UnitPicker} from '@src/core/components/ui';
import {PressableScale, Reveal, useAnimatedNumber} from '@src/core/components/anim';

const QUICK = [
  ['acre', 'katha'],
  ['bigha', 'shotok'],
  ['shotok', 'sqft'],
  ['hectare', 'acre'],
  ['sqm', 'sqft'],
];

export default function ConverterScreen({route}: TabScreenProps<'Converter'>) {
  const {c} = useApp();
  const {t, lang} = useI18n();
  const [from, setFrom] = useState('acre');
  const [to, setTo] = useState('katha');
  const [amount, setAmount] = useState('1');

  // Home's "ask" bar and quick chips arrive here with route params.
  const params = route.params;
  useEffect(() => {
    if (params && params.from && params.to) {
      setFrom(params.from);
      setTo(params.to);
      setAmount(params.amount ? String(params.amount) : '1');
    }
  }, [params]);

  const n = parseNumber(amount);
  const result = isFinite(n) ? convert(n, from, to) : NaN;
  const shownResult = useAnimatedNumber(result);

  return (
    <Screen tabBarSpace>
      <Txt bold size={28} style={styles.h1}>
        {t('conv')}
      </Txt>
      <Txt mute style={styles.sub}>
        {t('convSub')}
      </Txt>

      <Reveal index={0}>
      <Card style={styles.card}>
        <UnitPicker label={t('from')} value={from} onChange={setFrom} />
        <Field
          label={t('amount')}
          value={amount}
          onChangeText={text => setAmount(cleanDecimal(text))}
          style={styles.amount}
        />
        <View style={styles.swapRow}>
          <View style={[styles.line, {backgroundColor: c.line}]} />
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t('swap')}
            scaleTo={0.85}
            onPress={() => {
              setFrom(to);
              setTo(from);
            }}
            style={[styles.swap, {backgroundColor: c.soft}]}>
            <Icon name="swap" size={22} color={c.pt} />
          </PressableScale>
          <View style={[styles.line, {backgroundColor: c.line}]} />
        </View>
        <UnitPicker label={t('to')} value={to} onChange={setTo} />
      </Card>
      </Reveal>

      <Reveal index={1}>
      <View style={[styles.result, {backgroundColor: c.hero}]}>
        <Txt size={13} color="rgba(255,255,255,0.85)">
          {`${fmt(isFinite(n) ? n : 0, lang)} ${unitLabel(from, lang)} =`}
        </Txt>
        <Txt bold size={44} color={LIME} adjustsFontSizeToFit numberOfLines={1} style={styles.resultValue}>
          {isFinite(result) ? fmt(shownResult, lang) : '—'}
        </Txt>
        <Txt bold size={17} color="#fff">
          {unitLabel(to, lang)}
        </Txt>
      </View>
      </Reveal>

      <SectionLabel>{t('quick')}</SectionLabel>
      <View style={styles.quick}>
        {QUICK.map(([a, b]) => (
          <PressableScale
            key={`${a}-${b}`}
            onPress={() => {
              setFrom(a);
              setTo(b);
            }}
            style={[styles.quickChip, {backgroundColor: c.surface, borderColor: c.line}]}>
            <Txt bold size={13.5}>{unitLabel(a, lang)}</Txt>
            <Icon name="arrowRight" size={16} strokeWidth={2.4} color={c.pt} />
            <Txt bold size={13.5}>{unitLabel(b, lang)}</Txt>
          </PressableScale>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: {marginTop: 6},
  sub: {marginTop: 4, marginBottom: 18},
  card: {padding: 16},
  amount: {marginTop: 12},
  swapRow: {flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 14},
  line: {flex: 1, height: 1},
  swap: {width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center'},
  result: {marginTop: 12, borderRadius: 28, padding: 20},
  resultValue: {marginTop: 4},
  quick: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  quickChip: {
    height: 42,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
