module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // `@src/*` -> ./src/* (must stay before the worklets plugin).
    ['module-resolver', {root: ['.'], alias: {'@src': './src'}}],
    // react-native-worklets/plugin must be listed last (Reanimated 4).
    'react-native-worklets/plugin',
  ],
};
