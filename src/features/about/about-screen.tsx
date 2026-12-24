import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME} from '@src/core/theme/theme';
import {APP_URL} from '@src/core/config';
import {openUrl} from '@src/core/utils/hooks';
import {APP_VERSION_LABEL} from '@src/core/utils/app-version';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import {Btn, Card, Header} from '@src/core/components/ui';

export default function AboutScreen(_props: RootScreenProps<'About'>) {
  const {c} = useApp();
  const {t} = useI18n();
  return (
    <Screen>
      <Header title={t('about')} backLabel={t('back')} onBack={() => router.back()} />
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
          {APP_VERSION_LABEL}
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
      <Btn
        variant="soft"
        icon="share"
        title={t('website')}
        onPress={() => openUrl(APP_URL)}
        style={styles.web}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {alignItems: 'center', marginTop: 12},
  logo: {width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center'},
  name: {marginTop: 18, marginBottom: 4},
  card: {marginTop: 24, padding: 20},
  body: {marginTop: 8, lineHeight: 24},
  web: {marginTop: 16},
});
