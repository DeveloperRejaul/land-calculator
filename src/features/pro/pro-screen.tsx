import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import {PRO_COMING_SOON, PRO_PRICES} from '@src/core/config';
import {fmt} from '@src/core/utils/format';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import {Btn, Card, IconButton} from '@src/core/components/ui';
import {Float, PressableScale, Reveal} from '@src/core/components/anim';

const FEATURES = [
  ['pin', 'f1a', 'f1b'],
  ['bookmark', 'f2a', 'f2b'],
  ['split', 'f3a', 'f3b'],
  ['share', 'f4a', 'f4b'],
  ['check', 'f5a', 'f5b'],
];

export default function ProScreen(_props: RootScreenProps<'Pro'>) {
  const {c, pro, setPro, showSoon} = useApp();
  const {t, lang} = useI18n();
  const [plan, setPlan] = useState<'year' | 'month'>('year');

  // TODO: connect a billing SDK (e.g. react-native-iap / RevenueCat).
  // Until then the button simply toggles the local Pro flag.
  const unlock = () => (PRO_COMING_SOON ? showSoon() : setPro(true));

  return (
    <Screen>
      <View style={styles.close}>
        <IconButton name="close" label={t('close')} onPress={() => router.back()} />
      </View>
      <View style={styles.hero}>
        <Float distance={8} duration={1600}>
          <View style={styles.crown}>
            <Icon name="crown" size={42} color={ON_LIME} />
          </View>
        </Float>
        <Txt bold size={28} style={styles.center}>
          {t('proTitle')}
        </Txt>
        <Txt mute style={[styles.center, styles.sub]}>
          {t('proSub')}
        </Txt>
      </View>

      <Reveal index={1}>
      <Card style={styles.features}>
        {FEATURES.map(([icon, a, b]) => (
          <View key={a} style={[styles.feature, {borderBottomColor: c.line}]}>
            <View style={[styles.featureIcon, {backgroundColor: c.soft}]}>
              <Icon name={icon} size={22} color={c.pt} />
            </View>
            <View style={styles.flex}>
              <Txt bold>{t(a)}</Txt>
              <Txt mute size={13}>
                {t(b)}
              </Txt>
            </View>
          </View>
        ))}
      </Card>
      </Reveal>

      <Reveal index={2}>
      <View style={styles.plans}>
        {(['year', 'month'] as const).map(id => {
          const active = plan === id;
          return (
            <PressableScale
              key={id}
              accessibilityRole="button"
              onPress={() => setPlan(id)}
              style={[
                styles.plan,
                {backgroundColor: c.surface, borderColor: active ? LIME : c.line},
              ]}>
              <Txt bold>{t(id)}</Txt>
              <Txt mute bold size={15}>
                {`৳${fmt(PRO_PRICES[id], lang)} ${t(id === 'year' ? 'perYear' : 'perMonth')}`}
              </Txt>
              {id === 'year' ? (
                <View style={styles.badge}>
                  <Txt bold size={11} color={ON_LIME}>
                    {t('best')}
                  </Txt>
                </View>
              ) : null}
            </PressableScale>
          );
        })}
      </View>
      </Reveal>

      <Btn
        title={pro ? t('active') : t('cta')}
        onPress={unlock}
        disabled={pro}
        style={styles.cta}
      />
      <Txt mute size={13} style={[styles.center, styles.restore]}>
        {t('restore')}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  close: {alignItems: 'flex-end'},
  hero: {alignItems: 'center', marginTop: 4},
  crown: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: LIME,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  center: {textAlign: 'center'},
  sub: {marginTop: 6, maxWidth: 290},
  features: {marginTop: 22, paddingVertical: 4},
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  featureIcon: {width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center'},
  flex: {flex: 1},
  plans: {flexDirection: 'row', gap: 10, marginTop: 16},
  plan: {flex: 1, borderWidth: 2, borderRadius: 22, padding: 14, gap: 4},
  badge: {
    position: 'absolute',
    right: 10,
    top: -11,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: LIME,
    justifyContent: 'center',
  },
  cta: {marginTop: 16, minHeight: 56},
  restore: {marginTop: 12},
});
