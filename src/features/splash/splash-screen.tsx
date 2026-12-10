import React, {useEffect} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, {Defs, RadialGradient, Rect, Stop} from 'react-native-svg';
import {router} from '@src/core/navigation/router';
import type {RootScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import {LIME, ON_LIME} from '@src/core/theme/theme';
import AppIcon from '@src/core/components/app-icon';
import Txt from '@src/core/components/txt';
import {Float, Pulse, PressableScale} from '@src/core/components/anim';

export default function SplashScreen(_props: RootScreenProps<'Splash'>) {
  const {t} = useI18n();
  const {welcomed, setWelcomed} = useApp();
  const goHome = () =>
    router.replace('Main', {screen: 'Tabs', params: {screen: 'Home'}});

  // Returning users: show the logo briefly, then go straight to Home.
  useEffect(() => {
    if (!welcomed) {
      return undefined;
    }
    const timer = setTimeout(goHome, 1400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welcomed]);

  // First launch only: the welcome screen with the Start button.
  const onStart = () => {
    setWelcomed();
    goHome();
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <Pulse style={styles.glow}>
      <Svg width={520} height={520} pointerEvents="none">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={LIME} stopOpacity={0.32} />
            <Stop offset="0.45" stopColor="#1EAA78" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#06100C" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={520} height={520} fill="url(#glow)" />
      </Svg>
      </Pulse>

      <Animated.View entering={ZoomIn.duration(700).easing(Easing.out(Easing.back(1.6)))}>
      <Float distance={7} duration={1700}>
      <View style={styles.logo}>
        <AppIcon size={132} id="splashicon" />
      </View>
      </Float>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(350).duration(500)}>
        <Txt bold latin size={32} color="#FFFFFF" style={styles.name}>
          {t('appName')}
        </Txt>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(600).duration(600)}>
        <Txt size={16} color="rgba(255,255,255,0.85)" style={styles.tag}>
          {t('tagline')}
        </Txt>
      </Animated.View>

      {welcomed ? null : (
        <Animated.View entering={FadeInDown.delay(850).duration(500)}>
          <PressableScale
            accessibilityRole="button"
            onPress={onStart}
            style={styles.cta}>
            <Txt bold size={16} color={ON_LIME}>
              {t('start')}
            </Txt>
          </PressableScale>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#06100C',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  glow: {position: 'absolute', top: '12%'},
  logo: {
    width: 132,
    height: 132,
    borderRadius: 30,
    overflow: 'hidden',
  },
  name: {marginTop: 28, marginBottom: 8, textAlign: 'center'},
  tag: {textAlign: 'center'},
  cta: {
    marginTop: 48,
    height: 56,
    paddingHorizontal: 40,
    borderRadius: 28,
    backgroundColor: LIME,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
