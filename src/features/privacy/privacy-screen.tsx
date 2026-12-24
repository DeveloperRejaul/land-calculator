import React from 'react';
import {StyleSheet} from 'react-native';
import type {RootScreenProps} from '@src/core/navigation/types';
import {router} from '@src/core/navigation/router';
import {useI18n} from '@src/core/store/use-app';
import {PRIVACY_POLICY_URL} from '@src/core/config';
import {openUrl} from '@src/core/utils/hooks';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import {Btn, Card, Header} from '@src/core/components/ui';

export default function PrivacyScreen(_props: RootScreenProps<'Privacy'>) {
  const {t} = useI18n();
  return (
    <Screen>
      <Header title={t('privacy')} backLabel={t('back')} onBack={() => router.back()} />
      <Card>
        <Txt mute style={styles.body}>
          {t('privacyIntro')}
        </Txt>
      </Card>
      <Btn
        icon="share"
        title={t('privacyFull')}
        onPress={() => openUrl(PRIVACY_POLICY_URL)}
        style={styles.btn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {lineHeight: 24},
  btn: {marginTop: 16},
});
