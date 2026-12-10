import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import type {RootScreenProps} from '../navigation/types';
import {useApp, useI18n} from '../AppContext';
import {PRIVACY_POLICY_TEXT} from '../config';
import {LIME} from '../theme/theme';
import Screen from '../components/Screen';
import Txt from '../components/Txt';
import {Card, Header} from '../components/ui';

export function AboutScreen({navigation}: RootScreenProps<'About'>) {
  const {c} = useApp();
  const {t} = useI18n();
  return (
    <Screen>
      <Header title={t('about')} backLabel={t('back')} onBack={() => navigation.goBack()} />
      <View style={styles.center}>
        <View style={[styles.logo, {backgroundColor: c.primary}]}>
          <Svg width={52} height={52} viewBox="0 0 64 64">
            <Path d="M8 18H56V46H8Z" fill={LIME} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
          </Svg>
        </View>
        <Txt bold latin size={26} style={styles.name}>
          {t('appName')}
        </Txt>
        <Txt mute size={14}>
          v1.0.0
        </Txt>
      </View>
      <Card style={styles.card}>
        <Txt bold size={17}>
          {t('aboutTitle')}
        </Txt>
        <Txt mute style={styles.body}>
          {t('aboutText')}
        </Txt>
      </Card>
    </Screen>
  );
}

export function PrivacyScreen({navigation}: RootScreenProps<'Privacy'>) {
  const {t} = useI18n();
  return (
    <Screen>
      <Header title={t('privacy')} backLabel={t('back')} onBack={() => navigation.goBack()} />
      <Card>
        <Txt mute style={styles.body}>
          {PRIVACY_POLICY_TEXT}
        </Txt>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {alignItems: 'center', marginTop: 12},
  logo: {width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center'},
  name: {marginTop: 18, marginBottom: 4},
  card: {marginTop: 24, padding: 20},
  body: {marginTop: 8, lineHeight: 24},
});
