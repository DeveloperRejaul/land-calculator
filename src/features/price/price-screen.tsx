import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME} from '@src/core/theme/theme';
import {cleanDecimal, fmt, parseNumber} from '@src/core/utils/format';
import {UNIT_BY_ID, unitLabel} from '@src/core/utils/units';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import {Card, Field, Header, UnitPicker} from '@src/core/components/ui';
import {Reveal, useAnimatedNumber} from '@src/core/components/anim';

export default function PriceScreen({route}: RootScreenProps<'Price'>) {
  const {c} = useApp();
  const {t, lang} = useI18n();
  const [amount, setAmount] = useState(route.params?.amount ?? '10');
  const [unit, setUnit] = useState(route.params?.unit ?? 'katha');
  const [rate, setRate] = useState('');

  const a = parseNumber(amount);
  const r = parseNumber(rate);
  const ready = isFinite(a) && isFinite(r);
  const total = ready ? a * r : 0;
  const shownTotal = useAnimatedNumber(total);
  const perSqft = isFinite(r) ? r / UNIT_BY_ID[unit].f : 0;

  const chips = [
    `৳ ${fmt(perSqft, lang)} / ${unitLabel('sqft', lang)}`,
    `৳ ${fmt(perSqft * UNIT_BY_ID.shotok.f, lang)} / ${unitLabel('shotok', lang)}`,
  ];
  if (unit !== 'katha') {
    chips.push(`৳ ${fmt(perSqft * UNIT_BY_ID.katha.f, lang)} / ${unitLabel('katha', lang)}`);
  }

  return (
    <Screen>
      <Header title={t('priceT')} backLabel={t('back')} onBack={() => router.back()} />
      <Txt mute style={styles.sub}>
        {t('priceSub')}
      </Txt>
      <Reveal index={0}>
      <Card>
        <UnitPicker label={t('landAmt')} value={unit} onChange={setUnit} />
        <Field
          label={t('landAmt')}
          value={amount}
          onChangeText={text => setAmount(cleanDecimal(text))}
          style={styles.gap}
        />
        <Field
          label={t('rateFor', {unit: unitLabel(unit, lang)})}
          value={rate}
          onChangeText={text => setRate(cleanDecimal(text))}
          style={styles.gap}
        />
      </Card>
      </Reveal>
      <Reveal index={1}>
      <View style={[styles.result, {backgroundColor: c.hero}]}>
        <Txt size={13} color="rgba(255,255,255,0.85)">
          {t('totalPrice')}
        </Txt>
        <Txt bold size={42} color={LIME} adjustsFontSizeToFit numberOfLines={1} style={styles.value}>
          {`৳ ${fmt(shownTotal, lang)}`}
        </Txt>
        {ready ? (
          <View style={styles.chips}>
            {chips.map(text => (
              <View key={text} style={styles.chip}>
                <Txt bold size={13} color="#fff">
                  {text}
                </Txt>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      </Reveal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {marginBottom: 16},
  gap: {marginTop: 12},
  result: {marginTop: 12, borderRadius: 28, padding: 20},
  value: {marginTop: 4},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16},
  chip: {paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)'},
});
