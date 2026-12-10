import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {Circle, Path} from 'react-native-svg';
import type {DrawerNavigationProp} from '@react-navigation/drawer';
import type {DrawerParamList, TabScreenProps} from '../navigation/types';
import {useApp, useI18n} from '../AppContext';
import {LIME, ON_LIME} from '../theme/theme';
import {SHAPES, SHAPE_BY_ID} from '../lib/shapes';
import {unitLabel} from '../lib/units';
import {useProGate} from '../lib/hooks';
import Screen from '../components/Screen';
import AppIcon from '../components/AppIcon';
import Txt from '../components/Txt';
import Icon from '../components/Icon';
import Glyph from '../components/Glyph';
import {Card, IconButton, SectionLabel} from '../components/ui';
import {PressableScale, Reveal, Spin} from '../components/anim';

const ROW = 70;
const GAP = 12;
const tileHeight = (rows: number) => rows * ROW + (rows - 1) * GAP;

// Two bento columns; heights are in "rows" of 70 so both columns line up.
const LEFT = ['square', 'tri', 'ell', 'poly'];
const RIGHT = ['rect', 'circ', 'ring'];

const QUICK = [
  ['katha', 'shotok'],
  ['bigha', 'katha'],
  ['acre', 'bigha'],
  ['sqm', 'sqft'],
];

export default function HomeScreen({navigation}: TabScreenProps<'Home'>) {
  const {c, pro} = useApp();
  const {t, lang} = useI18n();
  const gate = useProGate(navigation);

  const openDrawer = () =>
    navigation.getParent<DrawerNavigationProp<DrawerParamList>>()?.openDrawer();

  const renderShape = (id: string, order: number) => {
    const s = SHAPE_BY_ID[id];
    const tall = s.rows === 3;
    return (
      <Reveal key={id} index={7 + order}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={s.name[lang]}
        onPress={() => navigation.navigate('Shape', {shapeId: id})}
        style={[
          styles.tile,
          {height: tileHeight(s.rows), backgroundColor: c.surface, borderColor: c.line},
        ]}>
        <View
          style={[
            styles.tileBlob,
            {
              width: tall ? 120 : 84,
              height: tall ? 120 : 84,
              borderRadius: tall ? 60 : 42,
              backgroundColor: `${s.color}26`,
            },
          ]}
        />
        <View style={styles.glyphBox}>
          <Glyph shape={s} size={tall ? 134 : 84} />
        </View>
        <View>
          <Txt bold size={20}>
            {s.name[lang]}
          </Txt>
          <Txt mute size={14}>
            {s.hint[lang]}
          </Txt>
        </View>
      </PressableScale>
      </Reveal>
    );
  };

  const tools = [
    {label: t('priceT'), icon: 'tag', go: () => navigation.navigate('Price'), locked: false},
    {label: t('splitT'), icon: 'split', go: () => gate('Split'), locked: !pro},
    {label: t('saved'), icon: 'bookmark', go: () => navigation.navigate('Saved'), locked: false},
  ];

  return (
    <Screen tabBarSpace header={
      <View style={styles.topRow}>
        <IconButton name="menu" label="Menu" onPress={openDrawer} />
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <AppIcon size={26} id="homeicon" />
          </View>
          <Txt bold latin size={15}>
            {t('appName')}
          </Txt>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Pro"
          onPress={() => navigation.navigate('Pro')}
          style={styles.proBtn}>
          <Icon name="crown" size={18} color={ON_LIME} />
          <Txt bold size={13} color={ON_LIME}>
            PRO
          </Txt>
        </PressableScale>
      </View>
    }>

      <Reveal index={1}>
      <Txt bold size={34} style={styles.title}>
        {t('title')}
      </Txt>
      </Reveal>

      <Reveal index={2}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.quickRow}
        contentContainerStyle={styles.quickContent}>
        {QUICK.map(([from, to]) => (
          <PressableScale
            key={`${from}-${to}`}
            onPress={() =>
              navigation.navigate('Converter', {from, to, amount: '1', stamp: Date.now()})
            }
            style={[styles.quick, {backgroundColor: c.surface, borderColor: c.line}]}>
            <Txt bold size={13}>
              {unitLabel(from, lang)} → {unitLabel(to, lang)}
            </Txt>
          </PressableScale>
        ))}
      </ScrollView>
      </Reveal>

      {/* Hero */}
      <Reveal index={3}>
      <PressableScale
        accessibilityRole="button"
        onPress={() => gate('Map')}
        style={[styles.hero, {backgroundColor: c.hero}]}>
        <Spin style={styles.heroArt} duration={70000}>
        <Svg width={240} height={240} viewBox="0 0 220 220">
          <Circle cx={110} cy={110} r={100} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
          <Circle cx={110} cy={110} r={72} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
          <Circle cx={110} cy={110} r={44} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
          <Path
            d="M60 80L150 60L170 130L110 170L50 140Z"
            fill={LIME}
            fillOpacity={0.22}
            stroke={LIME}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {[[60, 80], [150, 60], [170, 130], [110, 170], [50, 140]].map(([x, y]) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r={6} fill="#fff" />
          ))}
        </Svg>
        </Spin>
        <View style={styles.proChip}>
          <Icon name="crown" size={14} color={ON_LIME} />
          <Txt bold size={12} color={ON_LIME}>
            PRO
          </Txt>
        </View>
        <Txt bold size={25} color="#fff" style={styles.heroTitle}>
          {t('heroTitle')}
        </Txt>
        <Txt size={13.5} color="rgba(255,255,255,0.85)" style={styles.heroSub}>
          {t('heroSub')}
        </Txt>
        <View style={styles.heroCta}>
          <Icon name="pin" size={18} color="#0A4535" />
          <Txt bold size={14} color="#0A4535">
            {t('heroCta')}
          </Txt>
        </View>
      </PressableScale>
      </Reveal>

      <SectionLabel>{t('tools')}</SectionLabel>
      <View style={styles.toolRow}>
        {tools.map((tool, i) => (
          <Reveal key={tool.icon} index={4 + i} style={styles.toolWrap}>
          <Card onPress={tool.go} style={styles.tool}>
            <View style={[styles.toolIcon, {backgroundColor: c.soft}]}>
              <Icon name={tool.icon} size={22} color={c.pt} />
            </View>
            <Txt bold size={14}>
              {tool.label}
            </Txt>
            {tool.locked ? (
              <View style={styles.lock}>
                <Icon name="lock" size={16} color={LIME} />
              </View>
            ) : null}
          </Card>
          </Reveal>
        ))}
      </View>

      <SectionLabel>{t('shapesT')}</SectionLabel>
      <View style={styles.bento}>
        <View style={styles.col}>{LEFT.map((id, i) => renderShape(id, i * 2))}</View>
        <View style={styles.col}>
          {RIGHT.map((id, i) => renderShape(id, i * 2 + 1))}
          <PressableScale
            accessibilityRole="button"
            onPress={() => navigation.navigate('Units')}
            style={[styles.tile, styles.unitsTile, {height: tileHeight(2)}]}>
            <Icon name="book" size={30} color={ON_LIME} />
            <View>
              <Txt bold size={20} color={ON_LIME}>
                {t('unitsT')}
              </Txt>
              <Txt size={14} color="rgba(6,16,12,0.7)">
                {t('unitsHint')}
              </Txt>
            </View>
          </PressableScale>
        </View>
      </View>
    </Screen>
  );
}

// Re-exported so tests can check every shape has a tile.
export const HOME_SHAPE_IDS = SHAPES.map(s => s.id);

const styles = StyleSheet.create({
  topRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  brand: {flexDirection: 'row', alignItems: 'center', gap: 8},
  brandMark: {
    width: 26,
    height: 26,
    borderRadius: 9,
    overflow: 'hidden',
  },
  proBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 23,
    backgroundColor: LIME,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {marginTop: 24, marginBottom: 14, lineHeight: 44},
  quickRow: {marginTop: 0, marginHorizontal: -20},
  quickContent: {paddingHorizontal: 20, gap: 8},
  quick: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    marginTop: 18,
    borderRadius: 34,
    padding: 22,
    minHeight: 200,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  heroArt: {position: 'absolute', right: -70, top: -30},
  proChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: LIME,
  },
  heroTitle: {marginTop: 14, maxWidth: 210, lineHeight: 32},
  heroSub: {marginTop: 6, maxWidth: 210},
  heroCta: {
    alignSelf: 'flex-start',
    marginTop: 16,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolRow: {flexDirection: 'row', gap: 10},
  toolWrap: {flex: 1},
  tool: {height: 112, padding: 12, justifyContent: 'space-between'},
  toolIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lock: {position: 'absolute', right: 12, top: 12},
  bento: {flexDirection: 'row', gap: GAP},
  col: {flex: 1, gap: GAP},
  tile: {
    borderRadius: 30,
    borderWidth: 1,
    padding: 16,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  glyphBox: {flex: 1, marginHorizontal: -8, marginTop: -6, alignItems: 'center', justifyContent: 'center'},
  tileBlob: {position: 'absolute', right: -10, top: -10},
  unitsTile: {backgroundColor: LIME, borderColor: LIME},
});
