import React from 'react';
import {StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {DarkTheme, DefaultTheme} from '@react-navigation/native';
import '@src/core/i18n';
import {AppProvider, useApp} from '@src/core/store/use-app';
import ComingSoon from '@src/core/components/coming-soon';
import Navigation from '@src/core/navigation/navigation';
import {navigationRef} from '@src/core/navigation/router';

function Root() {
  const {ready, c, dark} = useApp();
  if (!ready) {
    // Wait for the saved theme so the first frame has the right colours.
    return null;
  }
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {...base.colors, background: c.bg, card: c.solid, text: c.ink, border: c.line},
  };
  return (
    <>
      <Navigation ref={navigationRef} theme={theme} />
      <ComingSoon />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppProvider>
          <Root />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
});
