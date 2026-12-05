import React from 'react';
import {StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {DarkTheme, DefaultTheme, NavigationContainer} from '@react-navigation/native';
import './src/app/i18n';
import {AppProvider, useApp} from './src/app/AppContext';
import RootNavigator from './src/app/navigation/RootNavigator';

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
    <NavigationContainer theme={theme}>
      <RootNavigator />
    </NavigationContainer>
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
