module.exports = {
  preset: '@react-native/jest-preset',
  resolver: 'react-native-reanimated/jest/resolver',
  moduleNameMapper: {'^@src/(.*)$': '<rootDir>/src/$1'},
  setupFiles: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|react-native-.*|@react-native(-community)?|@react-native-.*|@react-navigation/.*)/)',
  ],
};
