import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createDrawerNavigator} from '@react-navigation/drawer';
import type {DrawerContentComponentProps} from '@react-navigation/drawer';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import type {DrawerParamList, RootStackParamList, TabParamList} from './types';
import {useApp} from '../AppContext';
import TabBar from './TabBar';
import DrawerContent from './DrawerContent';
import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import ConverterScreen from '../screens/ConverterScreen';
import SavedScreen from '../screens/SavedScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ShapeScreen from '../screens/ShapeScreen';
import UnitsScreen from '../screens/UnitsScreen';
import PriceScreen from '../screens/PriceScreen';
import SplitScreen from '../screens/SplitScreen';
import MapScreen from '../screens/MapScreen';
import ProScreen from '../screens/ProScreen';
import {AboutScreen, PrivacyScreen} from '../screens/InfoScreens';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;
const renderDrawer = (props: DrawerContentComponentProps) => (
  <DrawerContent {...props} />
);

function Tabs() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{headerShown: false}}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Converter" component={ConverterScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function MainDrawer() {
  const {c} = useApp();
  return (
    <Drawer.Navigator
      drawerContent={renderDrawer}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {width: 304, backgroundColor: 'transparent'},
        overlayColor: 'rgba(0,0,0,0.62)',
      }}>
      <Drawer.Screen name="Tabs" component={Tabs} />
    </Drawer.Navigator>
  );
}

export default function RootNavigator() {
  const {c} = useApp();
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        contentStyle: {backgroundColor: c.bg},
        animation: 'fade_from_bottom',
      }}>
      <Stack.Screen name="Splash" component={SplashScreen} options={{animation: 'fade'}} />
      <Stack.Screen name="Main" component={MainDrawer} options={{animation: 'fade'}} />
      <Stack.Screen name="Shape" component={ShapeScreen} />
      <Stack.Screen name="Units" component={UnitsScreen} />
      <Stack.Screen name="Price" component={PriceScreen} />
      <Stack.Screen name="Split" component={SplitScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="Pro" component={ProScreen} options={{presentation: 'modal'}} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
    </Stack.Navigator>
  );
}
