import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useApp, useI18n} from '@src/core/store/use-app';
import {Btn, Sheet} from '@src/core/components/ui';
import Icon from '@src/core/components/icon';
import Txt from '@src/core/components/txt';

/** Global "coming soon" popup, opened with useApp().showSoon(). */
export default function ComingSoon() {
  const {c, soonOpen, hideSoon} = useApp();
  const {t} = useI18n();
  return (
    <Sheet visible={soonOpen} onClose={hideSoon}>
      <View style={styles.body}>
        <Icon name="crown" size={34} color={c.pt} />
        <Txt bold size={20} style={styles.center}>
          {t('soonT')}
        </Txt>
        <Txt mute style={styles.center}>
          {t('soonSub')}
        </Txt>
        <Btn title={t('ok')} onPress={hideSoon} style={styles.ok} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {alignItems: 'center', gap: 10, paddingTop: 8},
  center: {textAlign: 'center'},
  ok: {alignSelf: 'stretch', marginTop: 8},
});
