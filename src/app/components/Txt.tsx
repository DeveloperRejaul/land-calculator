import React from 'react';
import {Text} from 'react-native';
import type {TextProps} from 'react-native';
import {useApp, useI18n} from '../AppContext';
import {fontFor} from '../theme/theme';

type TxtProps = TextProps & {
  bold?: boolean;
  mute?: boolean;
  latin?: boolean;
  color?: string;
  size?: number;
};

/**
 * Themed text. `bold`, `mute` and `latin` (force the Latin font, e.g. brand
 * names) are the only switches; everything else is a normal Text prop.
 */
export default function Txt({
  bold,
  mute,
  latin,
  color,
  size = 15,
  style,
  children,
  ...rest
}: TxtProps) {
  const {c} = useApp();
  const {lang} = useI18n();
  return (
    <Text
      {...rest}
      style={[
        {
          color: color || (mute ? c.mute : c.ink),
          fontFamily: fontFor(lang, bold, latin),
          fontSize: size,
        },
        style,
      ]}>
      {children}
    </Text>
  );
}
