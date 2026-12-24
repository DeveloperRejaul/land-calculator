import React from 'react';
import {ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import type {StyleProp, ViewStyle} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Defs, RadialGradient, Stop, Rect} from 'react-native-svg';
import {useApp} from '@src/core/store/use-app';

type ScreenProps = {
  children?: React.ReactNode;
  scroll?: boolean;
  tabBarSpace?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: React.ReactNode;
  /** Pinned above the scrolling content. */
  header?: React.ReactNode;
};

/** Page shell: themed background, soft colour blobs, safe-area padding. */
export default function Screen({
  children,
  scroll = true,
  tabBarSpace = false,
  contentStyle,
  footer,
  header,
}: ScreenProps) {
  const {c} = useApp();
  const insets = useSafeAreaInsets();
  const bottom = (tabBarSpace ? 108 : 24) + insets.bottom;

  return (
    <View style={[styles.root, {backgroundColor: c.bg}]}>
      <StatusBar barStyle={c.barStyle} />
      <Blob color={c.blob1} style={styles.blobA} id="a" />
      <Blob color={c.blob2} style={styles.blobB} id="b" />
      {header ? (
        <View style={{paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 6}}>
          {header}
        </View>
      ) : null}
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            {paddingTop: header ? 8 : insets.top + 14, paddingBottom: bottom, paddingHorizontal: 20},
            contentStyle,
          ]}>
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.fill,
            {paddingTop: header ? 8 : insets.top + 14, paddingBottom: bottom, paddingHorizontal: 20},
            contentStyle,
          ]}>
          {children}
        </View>
      )}
      {footer}
    </View>
  );
}

function Blob({
  color,
  style,
  id,
}: {
  color: string;
  style: StyleProp<ViewStyle>;
  id: string;
}) {
  // Soft radial glow (no blur filter needed).
  const solid = color.replace(/[\d.]+\)$/, '1)').replace('rgba', 'rgb');
  const alpha = parseFloat(color.match(/([\d.]+)\)$/)?.[1] ?? '1');
  return (
    <Svg pointerEvents="none" width={420} height={420} style={[styles.blob, style]}>
      <Defs>
        <RadialGradient id={`g${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={solid} stopOpacity={Math.min(1, alpha * 1.6)} />
          <Stop offset="1" stopColor={solid} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={420} height={420} fill={`url(#g${id})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, overflow: 'hidden'},
  fill: {flex: 1},
  blob: {position: 'absolute'},
  blobA: {left: -160, top: -150},
  blobB: {right: -200, top: 380},
});
