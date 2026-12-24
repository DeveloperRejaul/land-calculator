import {
  CommonActions,
  DrawerActions,
  StackActions,
  createNavigationContainerRef,
} from '@react-navigation/native';
import type {RootStackParamsList, TabParamList} from '@src/core/navigation/types';

/** Attached to the navigation container in App.tsx. */
export const navigationRef = createNavigationContainerRef<RootStackParamsList>();

type Route = keyof RootStackParamsList | (string & {});

/**
 * The one place the app navigates from. Screens, hooks and navigation UI
 * (tab bar, drawer) all call `router.*` instead of using a `navigation` prop.
 * Calls are ignored until the navigation container is ready.
 */
class Router {
  /** Go to a screen of the root stack (pushes it, or focuses it if open). */
  push(name: Route, params?: object) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(CommonActions.navigate(name as string, params));
    }
  }

  /** Replace the current screen. */
  replace(name: Route, params?: object) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.replace(name as string, params));
    }
  }

  /** Make this the only screen in the stack. */
  reset(name: Route, params?: object) {
    if (navigationRef.isReady()) {
      navigationRef.reset({index: 0, routes: [{name: name as never, params: params as never}]});
    }
  }

  /** Go back one screen. */
  back() {
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  }

  /** Switch to a bottom tab (Home, Converter, Saved, Settings). */
  tab(name: keyof TabParamList, params?: object) {
    this.push('Main', {screen: 'Tabs', params: {screen: name, params}});
  }

  openDrawer() {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(DrawerActions.openDrawer());
    }
  }

  closeDrawer() {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(DrawerActions.closeDrawer());
    }
  }
}

export const router = new Router();
