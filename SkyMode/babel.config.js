module.exports = {
  presets: ['@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '@game': './src/game',
          '@ble': './src/ble',
          '@screens': './src/screens',
          '@components': './src/components',
          '@hooks': './src/hooks',
          '@state': './src/state',
          '@utils': './src/utils',
        },
      },
    ],
  ],
};
