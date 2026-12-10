import type {CompositeScreenProps, NavigatorScreenParams} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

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

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

/** Anything that can `navigate` — lets hooks accept either screen kind. */
export type AnyNavigation = {
  navigate: (name: any, params?: any) => void;
};
