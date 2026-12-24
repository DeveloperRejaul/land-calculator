import DeviceInfo from 'react-native-device-info';

/**
 * Version shown in the app. Read from the native build, so it always equals
 * `versionName` (android/app/build.gradle) / the iOS marketing version —
 * change it there and the app follows.
 */
export const APP_VERSION: string = DeviceInfo.getVersion();
/** The build number (`versionCode` on Android). */
export const APP_BUILD: string = DeviceInfo.getBuildNumber();
/** "v1.0.1" */
export const APP_VERSION_LABEL = `v${APP_VERSION}`;
