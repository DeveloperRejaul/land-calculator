import type {NavigatorScreenParams, RouteProp} from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Converter:
    | {from: string; to: string; amount?: string; stamp?: number}
    | undefined;
  Saved: undefined;
  Settings: undefined;
};

export type DrawerParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};

export type RootStackParamList = {
  Splash: undefined;
  Main: NavigatorScreenParams<DrawerParamList>;
  Shape: {shapeId: string};
  Units: undefined;
  Price: {amount?: string; unit?: string} | undefined;
  Split: {amount?: string; unit?: string} | undefined;
  Map: undefined;
  Pro: undefined;
  About: undefined;
  Privacy: undefined;
};

/**
 * Screens receive only `route` (their params). Navigation itself always goes
 * through `router` (src/core/navigation/router.ts), never a `navigation` prop.
 */
export type RootScreenProps<T extends keyof RootStackParamList> = {
  route: RouteProp<RootStackParamList, T>;
};

/** Skill-style aliases: the route map and the props type of a screen. */
export type RootStackParamsList = RootStackParamList;
export type ScreenType<T extends keyof RootStackParamList> = RootScreenProps<T>;

export type TabScreenProps<T extends keyof TabParamList> = {
  route: RouteProp<TabParamList, T>;
};
