import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import {cleanDecimal, fmt, parseNumber} from '@src/core/utils/format';
import {convert, unitLabel} from '@src/core/utils/units';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import {Card, Field, Header, SectionLabel, UnitPicker} from '@src/core/components/ui';
import {Pressable} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import {Reveal, useAnimatedNumber} from '@src/core/components/anim';

const PALETTE = ['#0F8B6B', '#2F6FDE', '#D9822B', '#B8458A', '#6B54D6', '#C9453F', '#2A8CA8', '#7A8F1E'];
const MIN_PARTS = 2;
const MAX_PARTS = 8;

export default function SplitScreen({route}: RootScreenProps<'Split'>) {
  const {c} = useApp();
  const {t, lang} = useI18n();
  const [amount, setAmount] = useState(route.params?.amount ?? '10');
  const [unit, setUnit] = useState(route.params?.unit ?? 'katha');
  const [parts, setParts] = useState(3);

  const total = parseNumber(amount);
  const each = isFinite(total) ? total / parts : 0;
  const shownEach = useAnimatedNumber(each);

  return (
    <Screen>
      <Header
        title={t('splitT')}
        backLabel={t('back')}
        onBack={() => router.back()}
        right={
          <View style={styles.proTag}>
            <Txt bold size={12} color={ON_LIME}>
              PRO
            </Txt>
          </View>
        }
      />
      <Txt mute style={styles.sub}>
        {t('splitSub')}
      </Txt>

      <Reveal>
      <Card>
        <UnitPicker label={t('landAmt')} value={unit} onChange={setUnit} />
        <Field
          label={t('landAmt')}
          value={amount}
          onChangeText={text => setAmount(cleanDecimal(text))}
          style={styles.gap}
        />
        <View style={styles.stepRow}>
          <Txt bold>{t('parts')}</Txt>
          <View style={styles.stepper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="-"
              onPress={() => setParts(n => Math.max(MIN_PARTS, n - 1))}
              style={[styles.stepBtn, {borderColor: c.line, borderWidth: 1.5}]}>
              <Icon name="minus" size={22} color={c.ink} />
            </Pressable>
            <Txt bold size={22} style={styles.count}>
              {fmt(parts, lang)}
            </Txt>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="+"
              onPress={() => setParts(n => Math.min(MAX_PARTS, n + 1))}
              style={[styles.stepBtn, {backgroundColor: c.soft}]}>
              <Icon name="plus" size={22} color={c.pt} />
            </Pressable>
          </View>
        </View>
      </Card>
      </Reveal>

      <View style={styles.bar}>
        {Array.from({length: parts}, (_, i) => (
          <Animated.View
            key={i}
            entering={ZoomIn.duration(260)}
            exiting={ZoomOut.duration(200)}
            layout={LinearTransition.springify().damping(16)}
            style={[styles.seg, {backgroundColor: PALETTE[i % PALETTE.length]}]}
          />
        ))}
      </View>

      <SectionLabel>{t('eachGets')}</SectionLabel>
      <View style={styles.list}>
        {Array.from({length: parts}, (_, i) => (
          <Animated.View
            key={i}
            entering={FadeInDown.duration(300)}
            exiting={FadeOut.duration(180)}
            layout={LinearTransition.springify().damping(18)}>
          <Card style={styles.part}>
            <View style={[styles.dot, {backgroundColor: PALETTE[i % PALETTE.length]}]} />
            <Txt bold style={styles.partName}>
              {`${t('partN')} ${fmt(i + 1, lang)}`}
            </Txt>
            <View style={styles.partValue}>
              <Txt bold>{`${fmt(shownEach, lang)} ${unitLabel(unit, lang)}`}</Txt>
              <Txt mute size={12.5}>
                {`${fmt(convert(each, unit, 'shotok'), lang)} ${unitLabel('shotok', lang)} · ${fmt(
                  convert(each, unit, 'sqft'),
                  lang,
                )} ${unitLabel('sqft', lang)}`}
              </Txt>
            </View>
          </Card>
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  proTag: {height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: LIME, justifyContent: 'center'},
  sub: {marginBottom: 16},
  gap: {marginTop: 12},
  stepRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14},
  stepper: {flexDirection: 'row', alignItems: 'center', gap: 10},
  stepBtn: {width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center'},
  count: {minWidth: 34, textAlign: 'center'},
  bar: {flexDirection: 'row', height: 16, gap: 3, marginTop: 16, borderRadius: 8, overflow: 'hidden'},
  seg: {flex: 1},
  list: {gap: 8},
  part: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14},
  dot: {width: 12, height: 12, borderRadius: 4},
  partName: {flex: 1},
  partValue: {alignItems: 'flex-end', flexShrink: 1},
});
