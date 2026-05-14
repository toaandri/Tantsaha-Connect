const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  override: true,
});

module.exports = {
  expo: {
    name: 'Tantsaha Connect',
    slug: 'tantsaha-connect-mobile',
    version: '1.0.0',
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
    },
    web: {
      favicon: './assets/images/favicon.png',
    },
    plugins: ['expo-font'],
    extra: {
      apiUrl:
        process.env.EXPO_PUBLIC_API_URL ||
        process.env.REACT_APP_API_URL ||
        'http://localhost:5000/api',
    },
  },
};
