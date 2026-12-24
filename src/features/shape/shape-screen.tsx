import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME} from '@src/core/theme/theme';
import {
  DEFAULT_POLY_SIDES,
  MAX_POLY_SIDES,
  MIN_POLY_SIDES,
  SHAPE_BY_ID,
  calcLine,
  computeArea,
  fieldKeysFor,
  fieldLabel,
} from '@src/core/utils/shapes';
import {cleanDecimal, fmt} from '@src/core/utils/format';
import {
  CHITTAGONG_UNITS,
  MAIN_UNITS,
  convert,
  unitLabel,
} from '@src/core/utils/units';
import {useOpenPro, useProGate, useShareReport} from '@src/core/utils/hooks';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import Action from '@src/features/shape/components/action';
import Glyph from '@src/core/components/glyph';
import {Btn, Card, Chip, Field, IconButton, Sheet} from '@src/core/components/ui';
import {Reveal, useAnimatedNumber} from '@src/core/components/anim';

export default function ShapeScreen({route}: RootScreenProps<'Shape'>) {
  const {c, canSave, addSaved} = useApp();
  const {t, lang} = useI18n();
  const gate = useProGate();
  const openPro = useOpenPro();
  const shareReport = useShareReport();
  const shape = SHAPE_BY_ID[route.params?.shapeId] || SHAPE_BY_ID.square;

  const [values, setValues] = useState<Record<string, string>>({});
  const [sides, setSides] = useState(DEFAULT_POLY_SIDES);
  const [unit, setUnit] = useState('shotok');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [savedOnce, setSavedOnce] = useState(false);

  const keys = fieldKeysFor(shape, sides);
  const result = useMemo(
    () => computeArea(shape, values, sides),
    [shape, values, sides],
  );
  const hasResult = result?.area !== undefined;
  const error = result?.error;
  const area = result?.area ?? 0;
  const heroValue = useAnimatedNumber(hasResult ? convert(area, 'sqft', unit) : 0);

  const setValue = (key: string, text: string) => {
    setSavedOnce(false);
    setValues(prev => ({...prev, [key]: cleanDecimal(text)}));
  };
  const reset = () => {
    setValues({});
    setSavedOnce(false);
  };

  const save = () => {
    if (!hasResult) {
      return;
    }
    if (!canSave) {
      openPro();
      return;
    }
    addSaved({name: shape.name[lang], shape: shape.id, area});
    setSavedOnce(true);
  };

  const share = () => {
    if (hasResult) {
      shareReport(t('reportTitle', {shape: shape.name[lang]}), area);
    }
  };

  const toPrice = () =>
    router.push('Price', {amount: String(+convert(area, 'sqft', 'katha').toFixed(2)), unit: 'katha'});
  const toSplit = () =>
    gate('Split', {amount: String(+convert(area, 'sqft', 'katha').toFixed(2)), unit: 'katha'});

  const errorText = error === 'tri' ? t('badTri') : error === 'ring' ? t('badRing') : '';
  const sqftLabel = unitLabel('sqft', lang);

  return (
    <Screen>
      <View style={styles.header}>
        <IconButton name="back" label={t('back')} onPress={() => router.back()} />
        <Txt bold size={19} style={styles.title}>
          {shape.name[lang]}
        </Txt>
        <IconButton name="eye" label={t('formula')} onPress={() => setFormulaOpen(true)} />
      </View>

      <Reveal index={0}>
        <View style={[styles.diagram, {backgroundColor: `${shape.color}22`}]}>
          <Glyph shape={shape} width={210} height={136} strokeWidth={1.8} showLabels />
        </View>
      </Reveal>

      <View style={styles.dimsRow}>
        <Txt bold mute size={13}>
          {t('dims').toUpperCase()}
        </Txt>
        <Pressable accessibilityRole="button" onPress={reset} style={styles.resetBtn}>
          <Icon name="refresh" size={16} color={c.mute} />
          <Txt bold mute size={13.5}>
            {t('reset')}
          </Txt>
        </Pressable>
      </View>

      <View style={styles.fields}>
        {keys.map((key, i) => (
          <Field
            key={key}
            label={
              shape.dynamic
                ? `${fieldLabel('a', lang)} ${fmt(i + 1, lang)}`
                : fieldLabel(key, lang)
            }
            value={values[key] ?? ''}
            onChangeText={text => setValue(key, text)}
            style={styles.fieldHalf}
          />
        ))}
      </View>

      {shape.dynamic ? (
        <View style={styles.polyRow}>
          <Btn
            variant="ghost"
            icon="minus"
            title={fmt(sides, lang)}
            onPress={() => setSides(n => Math.max(MIN_POLY_SIDES, n - 1))}
            style={styles.polyMinus}
          />
          <Btn
            variant="soft"
            icon="plus"
            title={t('addSide')}
            onPress={() => setSides(n => Math.min(MAX_POLY_SIDES, n + 1))}
            style={styles.polyPlus}
          />
        </View>
      ) : null}

      {errorText ? (
        <Reveal>
          <View style={[styles.notice, {backgroundColor: c.errBg}]}>
            <Txt bold size={14} color={c.errFg}>
              {errorText}
            </Txt>
          </View>
        </Reveal>
      ) : null}

      {!hasResult && !errorText ? (
        <View style={[styles.notice, styles.empty, {borderColor: c.line}]}>
          <Txt mute size={14} style={styles.center}>
            {t('empty')}
          </Txt>
        </View>
      ) : null}

      {hasResult ? (
        <>
          <Reveal>
          <View style={[styles.hero, {backgroundColor: c.hero}]}>
            <Txt size={13} color="rgba(255,255,255,0.85)">
              {t('total')}
            </Txt>
            <View style={styles.heroValueRow}>
              <Txt bold size={46} color={LIME} style={styles.heroValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmt(heroValue, lang)}
              </Txt>
              <Txt bold size={18} color="#fff">
                {unitLabel(unit, lang)}
              </Txt>
            </View>
            <View style={styles.chips}>
              {MAIN_UNITS.map(id => (
                <Chip
                  key={id}
                  onDark
                  active={id === unit}
                  label={unitLabel(id, lang)}
                  onPress={() => setUnit(id)}
                />
              ))}
            </View>
            <View style={styles.actions}>
              <Action
                icon="bookmark"
                label={savedOnce ? t('savedOk') : t('save')}
                active={savedOnce}
                onPress={save}
              />
              <Action icon="tag" label={t('priceT')} onPress={toPrice} />
              <Action icon="split" label={t('splitT')} locked onPress={toSplit} />
              <Action icon="share" label={t('share')} onPress={share} />
            </View>
          </View>
          </Reveal>

          <Reveal index={2}>
          <Card style={styles.rows}>
            {MAIN_UNITS.filter(id => id !== unit).map(id => (
              <Row key={id} label={unitLabel(id, lang)} value={fmt(convert(area, 'sqft', id), lang)} />
            ))}
            <Txt bold mute size={12} style={styles.chitt}>
              {t('chitt').toUpperCase()}
            </Txt>
            {CHITTAGONG_UNITS.map(id => (
              <Row key={id} label={unitLabel(id, lang)} value={fmt(convert(area, 'sqft', id), lang)} />
            ))}
          </Card>
          </Reveal>
        </>
      ) : null}

      <Sheet visible={formulaOpen} onClose={() => setFormulaOpen(false)}>
        <View style={styles.sheetHead}>
          <View style={[styles.sheetGlyph, {backgroundColor: `${shape.color}22`}]}>
            <Glyph shape={shape} size={40} />
          </View>
          <View>
            <Txt bold mute size={12}>
              {t('formula').toUpperCase()}
            </Txt>
            <Txt bold size={24}>
              {shape.name[lang]}
            </Txt>
          </View>
        </View>
        <View style={[styles.formulaBox, {backgroundColor: c.soft, borderColor: c.line}]}>
          <Txt bold size={21} color={c.pt} latin style={styles.formula}>
            {shape.formula}
          </Txt>
        </View>
        {hasResult ? (
          <View style={[styles.worked, {backgroundColor: c.bg, borderColor: c.line}]}>
            <Txt bold mute size={12}>
              {t('yourVals').toUpperCase()}
            </Txt>
            <Txt bold size={17} style={styles.workedText}>
              {calcLine(shape, result?.nums ?? [], area, lang, sqftLabel)}
            </Txt>
          </View>
        ) : null}
        <Txt mute size={14} style={styles.note}>
          {shape.note[lang]}
        </Txt>
        <Btn title={t('done')} onPress={() => setFormulaOpen(false)} style={styles.done} />
      </Sheet>
    </Screen>
  );
}

function Row({label, value}: {label: string; value: string}) {
  const {c} = useApp();
  return (
    <View style={[styles.row, {borderBottomColor: c.line}]}>
      <Txt mute>{label}</Txt>
      <Txt bold>{value}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  title: {flex: 1, textAlign: 'center'},
  diagram: {
    marginTop: 18,
    height: 160,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimsRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resetBtn: {flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8},
  fields: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4},
  fieldHalf: {width: '48.5%'},
  polyRow: {flexDirection: 'row', gap: 10, marginTop: 10},
  polyMinus: {flex: 1},
  polyPlus: {flex: 2},
  notice: {marginTop: 16, padding: 16, borderRadius: 18},
  empty: {borderWidth: 1.5, borderStyle: 'dashed', backgroundColor: 'transparent'},
  center: {textAlign: 'center'},
  hero: {marginTop: 16, borderRadius: 30, padding: 20},
  heroValueRow: {flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 4},
  heroValue: {flexShrink: 1},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16},
  actions: {flexDirection: 'row', gap: 8, marginTop: 16},
  rows: {marginTop: 12, paddingVertical: 6},
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chitt: {paddingTop: 14, paddingBottom: 4, letterSpacing: 1},
  sheetHead: {flexDirection: 'row', alignItems: 'center', gap: 14},
  sheetGlyph: {width: 60, height: 60, alignItems: 'center', justifyContent: 'center'},
  formulaBox: {marginTop: 18, padding: 18, borderWidth: 1},
  formula: {lineHeight: 32},
  worked: {marginTop: 12, padding: 16, borderWidth: 1},
  workedText: {marginTop: 6, lineHeight: 26},
  note: {marginTop: 12, lineHeight: 21},
  done: {marginTop: 18},
});
