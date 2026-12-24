import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, useWindowDimensions, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {GestureResponderEvent} from 'react-native';
import Svg, {Line, Polygon, Polyline, Rect, Text as SvgText} from 'react-native-svg';
import PopPoint from '@src/features/map/components/pop-point';
import {AMBER, CANVAS_HEIGHT, CELL, SCALES, SOON_FEATURES} from '@src/features/map/constants';
import type {Point} from '@src/features/map/types';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {fmt} from '@src/core/utils/format';
import {convert, unitLabel} from '@src/core/utils/units';
import {polygonMetrics} from '@src/core/utils/shapes';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import {Size} from '@src/core/utils/size';
import Icon from '@src/core/components/icon';
import {Btn, Card, Chip, FILL, Header, Sheet} from '@src/core/components/ui';
import {useOpenPro} from '@src/core/utils/hooks';
import {useAnimatedNumber} from '@src/core/components/anim';

export default function MapScreen(_props: RootScreenProps<'Map'>) {
  const {c, canSave, addSaved} = useApp();
  const {t, lang} = useI18n();
  const openPro = useOpenPro();
  const {width} = useWindowDimensions();
  const canvasWidth = width - 40;
  const [points, setPoints] = useState<Point[]>([]); // pixel coords
  const [scale, setScale] = useState(10);
  const [saved, setSaved] = useState(false);
  const [soon, setSoon] = useState(false); // "coming soon" popup

  const feet = useMemo(
    () => points.map(p => ({x: (p.x / CELL) * scale, y: (p.y / CELL) * scale})),
    [points, scale],
  );
  const {area, perimeter} = useMemo(() => polygonMetrics(feet), [feet]);
  const ready = points.length >= 3;
  const ftLabel = t('ft');
  const shownShotok = useAnimatedNumber(ready ? convert(area, 'sqft', 'shotok') : 0);

  const addPoint = (e: GestureResponderEvent) => {
    const {locationX, locationY} = e.nativeEvent;
    setSaved(false);
    setPoints(prev => [...prev, {x: locationX, y: locationY}]);
  };

  // Label each drawn edge; the closing edge only appears once it is a polygon.
  const edgeLabels = points
    .map((p, i) => {
      const last = i === points.length - 1;
      if (last && !ready) {
        return null;
      }
      const q = points[(i + 1) % points.length];
      const len = (Math.hypot(q.x - p.x, q.y - p.y) / CELL) * scale;
      return {key: i, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 8, text: `${fmt(len, lang)} ${ftLabel}`};
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);

  const gridV = Array.from({length: Math.floor(canvasWidth / CELL) + 1}, (_, i) => i * CELL);
  const gridH = Array.from({length: Math.floor(CANVAS_HEIGHT / CELL) + 1}, (_, i) => i * CELL);

  const save = () => {
    if (!ready) {
      return;
    }
    if (!canSave) {
      openPro();
      return;
    }
    addSaved({name: t('mapT'), shape: 'map', area});
    setSaved(true);
  };

  return (
    <Screen>
      <Header title={t('mapT')} backLabel={t('back')} onBack={() => router.back()} />

      <Pressable
        accessibilityLabel={t('mapSub')}
        onPress={addPoint}
        style={[styles.canvas, {width: canvasWidth, height: CANVAS_HEIGHT, backgroundColor: c.surface, borderColor: c.line}]}>
        <Svg width={canvasWidth} height={CANVAS_HEIGHT} pointerEvents="none">
          <Rect width={canvasWidth} height={CANVAS_HEIGHT} fill="transparent" />
          {gridV.map(x => (
            <Line key={`v${x}`} x1={x} y1={0} x2={x} y2={CANVAS_HEIGHT} stroke={c.line} strokeWidth={1} />
          ))}
          {gridH.map(y => (
            <Line key={`h${y}`} x1={0} y1={y} x2={canvasWidth} y2={y} stroke={c.line} strokeWidth={1} />
          ))}
          {ready ? (
            <Polygon
              points={points.map(p => `${p.x},${p.y}`).join(' ')}
              fill={AMBER}
              fillOpacity={0.28}
              stroke={AMBER}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          ) : points.length > 1 ? (
            <Polyline
              points={points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={AMBER}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          ) : null}
          {edgeLabels.map(l => (
            <SvgText
              key={l.key}
              x={l.x}
              y={l.y}
              fontSize={Size.font(12)}
              fontWeight="bold"
              fill={c.ink}
              stroke={c.bg}
              strokeWidth={3}
              textAnchor="middle">
              {l.text}
            </SvgText>
          ))}
          {points.map((p, i) => (
            <PopPoint key={i} x={p.x} y={p.y} />
          ))}
        </Svg>
        {points.length === 0 ? (
          <View style={styles.hint} pointerEvents="none">
            <Icon name="pin" size={26} color={c.mute} />
            <Txt mute style={styles.center}>
              {t('mapHint')}
            </Txt>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.soonRow}>
        {SOON_FEATURES.map(f => (
          <Pressable
            key={f.key}
            accessibilityRole="button"
            accessibilityLabel={t(f.key)}
            onPress={() => setSoon(true)}
            style={[styles.soonBtn, {borderColor: c.line, backgroundColor: c.surface}]}>
            <Icon name={f.icon} size={18} color={c.ink} />
            <Txt bold size={12.5}>
              {t(f.key)}
            </Txt>
          </Pressable>
        ))}
      </View>

      <View style={styles.scaleRow}>
        <Txt mute size={13}>
          {t('scale')}
        </Txt>
        {SCALES.map(s => (
          <Chip
            key={s}
            active={s === scale}
            label={`${fmt(s, lang)} ${ftLabel}`}
            onPress={() => setScale(s)}
          />
        ))}
      </View>

      <Card style={styles.panel}>
        <View style={styles.panelRow}>
          <View>
            <Txt bold mute size={12}>
              {t('areaT').toUpperCase()}
            </Txt>
            <View style={styles.valueRow}>
              <Txt bold size={36}>
                {fmt(shownShotok, lang)}
              </Txt>
              <Txt bold size={16}>
                {unitLabel('shotok', lang)}
              </Txt>
            </View>
          </View>
          <View style={styles.side}>
            <Txt mute size={13.5}>
              {`${fmt(ready ? convert(area, 'sqft', 'katha') : 0, lang)} ${unitLabel('katha', lang)}`}
            </Txt>
            <Txt mute size={13.5}>
              {`${fmt(ready ? area : 0, lang)} ${unitLabel('sqft', lang)}`}
            </Txt>
          </View>
        </View>
        <View style={styles.pills}>
          <View style={[styles.pill, {backgroundColor: c.soft}]}>
            <Txt bold size={13} color={c.pt}>
              {`${t('perim')}: ${fmt(ready ? perimeter : 0, lang)} ${ftLabel}`}
            </Txt>
          </View>
          <View style={[styles.pill, {borderColor: c.line, borderWidth: 1}]}>
            <Txt bold size={13}>
              {`${fmt(points.length, lang)} ${t('points')}`}
            </Txt>
          </View>
        </View>
        <View style={styles.btnRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('undo')}
            onPress={() => {
              setSaved(false);
              setPoints(prev => prev.slice(0, -1));
            }}
            style={[styles.undo, {borderColor: c.line}]}>
            <Icon name="undo" size={22} color={c.ink} />
          </Pressable>
          <Btn
            variant="soft"
            icon="refresh"
            title={t('clear')}
            onPress={() => {
              setSaved(false);
              setPoints([]);
            }}
            style={styles.flex}
          />
          <Btn
            icon="bookmark"
            title={saved ? t('savedOk') : t('save')}
            disabled={!ready}
            onPress={save}
            style={styles.flex}
          />
        </View>
      </Card>

      <Sheet visible={soon} onClose={() => setSoon(false)}>
        <View style={styles.soonBody}>
          <Icon name="spark" size={34} color={c.pt} />
          <Txt bold size={20} style={styles.center}>
            {t('soonT')}
          </Txt>
          <Txt mute style={styles.center}>
            {t('soonSub')}
          </Txt>
          <Btn title={t('ok')} onPress={() => setSoon(false)} style={styles.soonOk} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  canvas: {borderWidth: 1, borderRadius: 24, overflow: 'hidden'},
  hint: {...FILL, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 30},
  center: {textAlign: 'center'},
  soonRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12},
  soonBtn: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, borderWidth: 1},
  soonBody: {alignItems: 'center', gap: 10, paddingTop: 8},
  soonOk: {alignSelf: 'stretch', marginTop: 8},
  scaleRow: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14},
  panel: {marginTop: 14},
  panelRow: {flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between'},
  valueRow: {flexDirection: 'row', alignItems: 'baseline', gap: 8},
  side: {alignItems: 'flex-end'},
  pills: {flexDirection: 'row', gap: 8, marginTop: 12},
  pill: {paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12},
  btnRow: {flexDirection: 'row', gap: 10, marginTop: 16},
  undo: {width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center'},
  flex: {flex: 1},
});
