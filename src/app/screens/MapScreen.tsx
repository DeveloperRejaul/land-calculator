import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, useWindowDimensions, View} from 'react-native';
import type {GestureResponderEvent} from 'react-native';
import Svg, {Circle, Line, Polygon, Polyline, Rect, Text as SvgText} from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type {RootScreenProps} from '../navigation/types';
import {useApp, useI18n} from '../AppContext';
import {fmt} from '../lib/format';
import {convert, unitLabel} from '../lib/units';
import {polygonMetrics} from '../lib/shapes';
import Screen from '../components/Screen';
import Txt from '../components/Txt';
import Icon from '../components/Icon';
import {Btn, Card, Chip, FILL, Header} from '../components/ui';
import {SPRING, useAnimatedNumber} from '../components/anim';

type Point = {x: number; y: number};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A boundary point that springs from nothing to full size when placed. */
function PopPoint({x, y}: Point) {
  const r = useSharedValue(0);
  React.useEffect(() => {
    r.value = withSpring(9, {...SPRING, damping: 9});
  }, [r]);
  const animatedProps = useAnimatedProps(() => ({r: r.value}));
  return (
    <AnimatedCircle
      cx={x}
      cy={y}
      animatedProps={animatedProps}
      fill="#fff"
      stroke={AMBER}
      strokeWidth={4}
    />
  );
}

const CELL = 40; // px per grid square
const CANVAS_HEIGHT = 360;
const SCALES = [5, 10, 20, 50]; // feet per grid square
const AMBER = '#F2B33D';

export default function MapScreen({navigation}: RootScreenProps<'Map'>) {
  const {c, canSave, addSaved} = useApp();
  const {t, lang} = useI18n();
  const {width} = useWindowDimensions();
  const canvasWidth = width - 40;
  const [points, setPoints] = useState<Point[]>([]); // pixel coords
  const [scale, setScale] = useState(10);
  const [saved, setSaved] = useState(false);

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
      navigation.navigate('Pro');
      return;
    }
    addSaved({name: t('mapT'), shape: 'map', area});
    setSaved(true);
  };

  return (
    <Screen>
      <Header title={t('mapT')} backLabel={t('back')} onBack={() => navigation.goBack()} />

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
              fontSize={12}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  canvas: {borderWidth: 1, borderRadius: 24, overflow: 'hidden'},
  hint: {...FILL, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 30},
  center: {textAlign: 'center'},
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
