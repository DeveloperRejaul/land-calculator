import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useApp} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import {PRO_COMING_SOON} from '@src/core/config';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import {PressableScale} from '@src/core/components/anim';
import type {ActionProps} from '@src/features/shape/types';

/** Round action button on the result card (share, price, split, ...). */
export default function Action({
  icon,
  label,
  onPress,
  active,
  locked,
}: ActionProps) {
  const {pro} = useApp();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      scaleTo={0.92}
      style={[
        styles.action,
        {backgroundColor: active ? LIME : 'rgba(255,255,255,0.16)'},
      ]}>
      <Icon name={icon} size={20} color={active ? ON_LIME : '#fff'} />
      <Txt bold size={11.5} color={active ? ON_LIME : '#fff'} numberOfLines={1}>
        {label}
      </Txt>
      {locked && (PRO_COMING_SOON || !pro) ? (
        <View style={styles.actionLock}>
          <Icon name="crown" size={12} color={LIME} />
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionLock: {position: 'absolute', right: 6, top: 6},
});
