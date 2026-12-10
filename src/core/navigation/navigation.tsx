import React from 'react';
import {createStaticNavigation} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createDrawerNavigator} from '@react-navigation/drawer';
import type {DrawerContentComponentProps} from '@react-navigation/drawer';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import TabBar from '@src/core/navigation/tab-bar';
import DrawerContent from '@src/core/navigation/drawer-content';
import {
  AboutScreen,
  ConverterScreen,
  HomeScreen,
  MapScreen,
  PriceScreen,
  PrivacyScreen,
  ProScreen,
  SavedScreen,
  SettingsScreen,
  ShapeScreen,
  SplashScreen,
  SplitScreen,
  UnitsScreen,
} from '@src/core/navigation/screens';

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;
const renderDrawer = (props: DrawerContentComponentProps) => (
  <DrawerContent {...props} />
);

const Tabs = createBottomTabNavigator({
  tabBar: renderTabBar,
  screenOptions: {headerShown: false},
  screens: {
    Home: HomeScreen,
    Converter: ConverterScreen,
    Saved: SavedScreen,
    Settings: SettingsScreen,
  },
});

const MainDrawer = createDrawerNavigator({
  drawerContent: renderDrawer,
  screenOptions: {
    headerShown: false,
    drawerType: 'front',
    drawerStyle: {width: 304, backgroundColor: 'transparent'},
    overlayColor: 'rgba(0,0,0,0.62)',
  },
  screens: {Tabs},
});

/** The whole app flow in one config object (static API). */
const RootStack = createNativeStackNavigator({
  initialRouteName: 'Splash',
  screenOptions: ({theme}) => ({
    headerShown: false,
    // The theme is set in App.tsx from the active palette.
    contentStyle: {backgroundColor: theme.colors.background},
    animation: 'fade_from_bottom',
  }),
  screens: {
    Splash: {screen: SplashScreen, options: {animation: 'fade'}},
    Main: {screen: MainDrawer, options: {animation: 'fade'}},
    Shape: ShapeScreen,
    Units: UnitsScreen,
    Price: PriceScreen,
    Split: SplitScreen,
    Map: MapScreen,
    Pro: {screen: ProScreen, options: {presentation: 'modal'}},
    About: AboutScreen,
    Privacy: PrivacyScreen,
  },
});

const Navigation = createStaticNavigation(RootStack);
export default Navigation;
